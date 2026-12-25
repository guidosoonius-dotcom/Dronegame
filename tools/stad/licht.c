// Rekent voor elk punt in de lucht van Gouda uit hoeveel licht er aankomt. Drie soorten, los van elkaar:
// hemel (open lucht), zon (weerkaatst van gevels en straat) en kaars (ramen en lantaarns laag aan de gevel).
// De stad is een hoogtekaart, dus een straal volgen is snel. Gebouwd en gestart door licht.py.
#include <math.h>
#include <stdint.h>
#include <stdlib.h>
#ifndef N
#define N 2048 // beeldpunten van de hoogtekaart
#endif
#ifndef G
#define G 408 // vakjes van het lichtvolume
#endif
#define L 16
#ifndef MAAT
#define MAAT 816.f // breedte van de kaart in meters
#endif
#define CEL (MAAT / G) // breedte van een cel
static const float PX = N / MAAT;
static inline float laag(float k) { return .7f * k + .1f * k * k; }
static inline float opHoogte(float y) { float k = (-.7f + sqrtf(.49f + .4f * fmaxf(y, 0))) / .2f; return k > L - 1.001f ? L - 1.001f : k; }
static inline float tk(const float *m, float x, float y) { int i = x * PX, j = y * PX; return (i < 0 || j < 0 || i >= N || j >= N) ? 0 : m[j * N + i]; }
static inline uint32_t rnd(uint32_t *s) { *s ^= *s << 13; *s ^= *s >> 17; *s ^= *s << 5; return *s; }
static inline float ru(uint32_t *s) { return (rnd(s) >> 8) * (1.f / 16777216.f); }

static void lees(const float *v, float x, float y, float z, float *uit) { // drieklank uit het volume van de vorige ronde
  float gx = x / CEL - .5f, gy = y / CEL - .5f, gz = opHoogte(z);
  int i = gx, j = gy, k = gz; uit[0] = uit[1] = uit[2] = 0;
  if (gx < 0 || gy < 0 || i >= G - 1 || j >= G - 1) return;
  float fx = gx - i, fy = gy - j, fz = gz - k;
  for (int q = 0; q < 8; q++) {
    float w = ((q & 1) ? fx : 1 - fx) * ((q & 2) ? fy : 1 - fy) * ((q & 4) ? fz : 1 - fz);
    const float *c = v + 4 * (((size_t)(k + !!(q & 4)) * G + j + !!(q & 2)) * G + i + (q & 1));
    for (int a = 0; a < 3; a++) uit[a] += w * c[a];
  }
}

// H gebouwhoogte, Z hoogte van de zonschaduw, T en B top en onderkant van boomkruinen, zon = richting (oost, noord, hoog)
void bak(const float *H, const float *Z, const float *T, const float *B, const float *zon, const float *oud, float *nieuw, int stralen) {
#pragma omp parallel for collapse(2) schedule(dynamic, 64)
  for (int j = 0; j < G; j++) for (int i = 0; i < G; i++) for (int k = 0; k < L; k++) {
    uint32_t s = (j * 73856093u) ^ (i * 19349663u) ^ (k * 83492791u) ^ 0x9e3779b9u; if (!s) s = 1;
    float som[3] = {0, 0, 0}; int tel = 0, open = 0;
    for (int r = 0; r < stralen; r++) {
      float x = (i + .1f + .8f * ru(&s)) * CEL, y = (j + .1f + .8f * ru(&s)) * CEL, z = laag(k) + (k ? (ru(&s) - .5f) * .5f * (.7f + .2f * k) : .15f + .3f * ru(&s));
      if (z < tk(H, x, y) + .05f) continue;
      open++;
      float u = (r + ru(&s)) / stralen * 2 - 1, h = 6.2831853f * ru(&s), q = sqrtf(1 - u * u), dx = q * cosf(h), dy = q * sinf(h), dz = u;
      tel++;
      float t = .15f, st = .3f; int raak = 0; float vx = x, vy = y, vz = z;
      while (t < 170) {
        float px = x + dx * t, py = y + dy * t, pz = z + dz * t;
        if (pz > 48) break;
        if (pz <= 0) { raak = 1; break; }
        float g = tk(H, px, py);
        if (pz < g) { raak = pz > g - 1.2f && pz > 2.5f ? 2 : 3; break; } // 2 dak, 3 gevel
        float top = tk(T, px, py);
        if (pz < top && pz > tk(B, px, py) && ru(&s) < st * .55f) { raak = 4; break; }
        vx = px; vy = py; vz = pz; t += st; st = fminf(st * 1.07f, 1.6f);
      }
      if (!raak) { som[0] += dz > 0 ? 1 : .35f; continue; }
      static const float wit[5] = {0, .5f, .42f, .52f, .38f};
      float in[3]; lees(oud, vx, vy, vz, in);
      // zon op het geraakte vlak: gevels staan dwars op de straal, dus schat de normaal terug langs de straal
      float zonhoek = raak == 3 ? fmaxf(0, -(dx * zon[0] + dy * zon[1]) / fmaxf(.2f, q)) * .9f : raak == 4 ? .5f : zon[2] * 1.2f;
      float zicht = vz > tk(Z, vx, vy) - .1f ? 1 : 0;
      som[0] += wit[raak] * in[0]; som[1] += wit[raak] * (zonhoek * zicht + in[1]);
      som[2] += wit[raak] * in[2] + (raak == 3 && vz < 3.4f ? 1.f : raak == 3 && vz < 9 ? .22f : 0);
    }
    float *c = nieuw + 4 * (((size_t)k * G + j) * G + i);
    for (int a = 0; a < 3; a++) c[a] = tel ? som[a] / tel : 0;
    c[3] = open / (float)stralen;
  }
}
