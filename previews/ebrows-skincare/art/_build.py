"""Builds the Ebrows line illustrations (brow techniques, shapes, healing stages, lips, face map, crescent).
Procedural so every brow shares one geometry. Run: python3 art/_build.py (from previews/ebrows-skincare)."""
import math, random, json, os
OUT=os.path.dirname(__file__)
INK='#3a2d26'; GOLD='#b08a3e'; BLUSH='#e7c3b4'; ROSE='#c98377'

def ss(a,b,x):
    t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)

SHAPES={
 # center y and half-thickness along t (0=head,1=tail) in a 300x150 box
 'soft':   dict(arch=.64, rise=30, tail=20, head=16),
 'straight':dict(arch=.70, rise=12, tail=10, head=15),
 'lifted': dict(arch=.60, rise=40, tail=12, head=16),
}
def geom(shape):
    p=SHAPES[shape]
    def c(t):
        if t<p['arch']: return 82-p['rise']*math.sin(t/p['arch']*math.pi/2)
        u=(t-p['arch'])/(1-p['arch']); return 82-p['rise']+p['tail']*u**1.5
    def h(t): return p['head']*(1-t)**.62+.6 - 2*ss(0,.08,.08-t)
    def x(t): return 22+256*t
    return c,h,x

def outline(shape):
    c,h,x=geom(shape); n=60
    up=[(x(i/n),c(i/n)-h(i/n)) for i in range(n+1)]
    lo=[(x(i/n),c(i/n)+h(i/n)) for i in range(n,-1,-1)]
    pts=up+lo
    return 'M'+' L'.join(f'{a:.1f},{b:.1f}' for a,b in pts)+'Z'

def strokes(shape,rnd,tmax=1.0,tmin=0.0,op=(.7,.95),w=1.05,drop=None):
    c,h,x=geom(shape); out=[]
    for i in range(760):
        t=rnd.uniform(tmin,tmax)
        if rnd.random()>.35+.65*(1-abs(t-.3)): pass
        v=rnd.uniform(-1,1)
        if drop and drop(t,v,rnd): continue
        px,py=x(t),c(t)+v*h(t)*.92
        # direction: near head strokes stand up, then lean toward the tail and follow the arch
        dc=(c(min(1,t+.01))-c(max(0,t-.01)))/(x(min(1,t+.01))-x(max(0,t-.01)))
        slope=math.atan(dc)
        ang=(1-ss(0,.22,t))*math.radians(-72)+ss(0,.22,t)*(slope-math.radians(14+8*v))
        L=rnd.uniform(9,16)*(1-.45*t)
        dx,dy=math.cos(ang)*L,math.sin(ang)*L
        bend=rnd.uniform(-2,2)
        mx,my=px+dx/2-dy*.12*bend,py+dy/2+dx*.12*bend
        out.append(f'<path d="M{px:.1f},{py:.1f} Q{mx:.1f},{my:.1f} {px+dx:.1f},{py+dy:.1f}" stroke-opacity="{rnd.uniform(*op):.2f}"/>')
    return f'<g fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="round">'+''.join(out)+'</g>'

def powder(shape,rnd,tmin=0.0,ramp=(0,.55),n=2600,base=.18):
    c,h,x=geom(shape); out=[]
    for i in range(n):
        t=rnd.uniform(tmin,1); v=rnd.uniform(-1,1)
        dens=(.12+.88*ss(*ramp,t))*(1-.55*abs(v)**3)
        if rnd.random()>dens: continue
        out.append(f'<circle cx="{x(t):.1f}" cy="{c(t)+v*h(t):.1f}" r="{rnd.uniform(.55,1.05):.2f}"/>')
    g=f'<defs><linearGradient id="pg{tmin:.0f}" x1="0" x2="1"><stop offset="0" stop-color="{INK}" stop-opacity="0"/><stop offset=".7" stop-color="{INK}" stop-opacity="{base:.2f}"/></linearGradient></defs>'
    return g+f'<path d="{outline(shape)}" fill="url(#pg{tmin:.0f})"/>'+f'<g fill="{INK}" fill-opacity=".55">'+''.join(out)+'</g>'

def eye(dx=0):
    # closed lid with a few lashes, under the brow
    lash=''.join(f'<path d="M{150+dx+i*14:.0f},{128+abs(i)*.9:.1f} q{1+i*.6:.1f},6 {2+i*1.1:.1f},10"/>' for i in range(-5,6))
    return (f'<g fill="none" stroke="{INK}" stroke-width="1.2" stroke-linecap="round" opacity=".55">'
            f'<path d="M{78+dx},{122} C{110+dx},{140} {190+dx},{140} {226+dx},{118}"/>{lash}</g>')

def svg(body,vb='0 0 300 150'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none">{body}</svg>'

def save(name,s):
    open(os.path.join(OUT,name),'w').write(s)

R=lambda k: random.Random(k)
# techniques
save('brow-hairstroke.svg',svg(strokes('soft',R(1))+eye()))
save('brow-powder.svg',svg(powder('soft',R(2))+eye()))
save('brow-combo.svg',svg(powder('soft',R(3),ramp=(.25,.7),n=2000)+strokes('soft',R(4),tmax=.55)+eye()))
# shapes (hair-stroke texture so they read as brows, not blobs)
for s in SHAPES: save(f'shape-{s}.svg',svg(strokes(s,R(10+len(s)))))
# healing stages
save('heal-1-fresh.svg',svg(strokes('soft',R(1),op=(.92,1),w=1.35)))
def flake(t,v,r): return (math.sin(t*23+v*3)>.35 and r.random()<.8)
fl=''.join(f'<path d="M{r1:.0f},{r2:.0f} l3,-1.5 l1.5,2.5 l-3,1z" fill="{INK}" fill-opacity=".45"/>' for r1,r2 in [(70,74),(118,58),(166,47),(205,52),(240,60),(98,66)])
save('heal-2-flaking.svg',svg(strokes('soft',R(1),drop=flake,op=(.6,.9))+fl))
save('heal-3-ghosting.svg',svg(f'<g opacity=".32">{strokes("soft",R(1))}</g>'))
save('heal-4-settled.svg',svg(f'<g opacity=".82">{strokes("soft",R(1))}</g>'))
# lips: natural vs lip blush
UP='M14,46 C34,34 54,20 74,24 C84,26 88,31 95,31 C102,31 106,26 116,24 C136,20 156,34 176,46'
LO='C150,74 124,84 95,84 C66,84 40,74 14,46Z'
MID='M14,46 C44,52 70,51 95,52 C120,51 146,52 176,46'
lip=lambda fill,op,lw: (f'<path d="{UP} {LO}" fill="{fill}" fill-opacity="{op}" stroke="{INK}" stroke-width="{lw}" stroke-opacity=".7"/>'
                        f'<path d="{MID}" stroke="{INK}" stroke-width="1.1" stroke-opacity=".6" fill="none"/>')
save('lips-natural.svg',svg(lip(BLUSH,.55,1),'0 0 190 100'))
save('lips-blush.svg',svg(f'<defs><radialGradient id="lb" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="{ROSE}" stop-opacity=".55"/><stop offset="1" stop-color="{ROSE}" stop-opacity=".95"/></radialGradient></defs>'+lip('url(#lb)',1,1.5),'0 0 190 100'))
# face map: one brow pair over closed eyes, gold mapping lines
def mirrored(inner):
    return f'<g transform="translate(300,0) scale(-1,1)">{inner}</g>'
brow=strokes('soft',R(1))
face=(f'<g transform="translate(330,40) scale(.9)">{brow}{eye()}</g>'
      f'<g transform="translate(270,40) scale(-.9,.9)">{brow}{eye()}</g>'
      f'<path d="M282,236 C274,246 280,254 290,252 M318,236 C326,246 320,254 310,252 M292,256 C297,259 303,259 308,256" stroke="{INK}" stroke-opacity=".5" stroke-width="1.3" stroke-linecap="round" fill="none"/>'
      f'<g stroke="{GOLD}" stroke-width="1" stroke-dasharray="4 4" fill="none">'
      f'<path d="M276,246 L248,40"/><path d="M276,246 L170,40"/><path d="M276,246 L96,70"/>'
      f'<path d="M324,246 L352,40"/><path d="M324,246 L430,40"/><path d="M324,246 L504,70"/>'
      f'<path d="M40,78 L560,78" stroke-dasharray="2 6"/></g>')
save('face-map.svg',svg(face,'20 10 560 270'))
# crescent from her logo
b=json.load(open(os.path.join(OUT,'..','business.config.json')))['brand']['markPaths']
save('crescent.svg',f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{b["viewBox"]}"><g transform="{b["transform"]}"><path fill="#b98f35" d="{b["crescent"]}"/></g></svg>')
print('ok')
