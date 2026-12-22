"""Maakt van de getrapte grondkaart vloeiende oevers en stoepranden. r water, g groen, b rijweg. Gebruik: grond.py WERKMAP UITMAP"""
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
W,O=sys.argv[1:3]; a=np.asarray(Image.open(W+'/city/grond.png').convert('RGB')).astype(np.float32)/255
b=np.dstack([nd.gaussian_filter(a[...,c],1.5) for c in range(3)]); b=np.clip((b-.5)*1.5+.5,0,1); b=np.round(b*20)/20
Image.fromarray(np.round(b*255).astype(np.uint8)).save(O+'/grond.webp',lossless=True,quality=100,method=6); print('grond',os.path.getsize(O+'/grond.webp'),'bytes')
