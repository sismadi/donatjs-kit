"""DonatFont Bold: grotesk tebal, digambar lewat kode. Jalankan: python build.py"""
import pathops
from fontTools.pens.basePen import BasePen
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen

V, H = 164, 136          # tebal batang tegak / datar
C, X, A, D = 700, 530, 750, -200
O, K = 12, .66           # overshoot, kekotakan lengkung
S = 44                   # sidebearing

def poly(*p):
    s = pathops.Path(); s.moveTo(*p[0])
    for q in p[1:]: s.lineTo(*q)
    s.close(); return s
def R(x0,y0,x1,y1): return poly((x0,y0),(x1,y0),(x1,y1),(x0,y1))
def E(x0,y0,x1,y1,k=K):
    cx,cy,a,b=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2
    s=pathops.Path(); s.moveTo(cx+a,cy)
    s.cubicTo(cx+a,cy+b*k, cx+a*k,cy+b, cx,cy+b)
    s.cubicTo(cx-a*k,cy+b, cx-a,cy+b*k, cx-a,cy)
    s.cubicTo(cx-a,cy-b*k, cx-a*k,cy-b, cx,cy-b)
    s.cubicTo(cx+a*k,cy-b, cx+a,cy-b*k, cx+a,cy)
    s.close(); return s
def op(a,b,o): return pathops.op(a,b,o)
def U(*s):
    r=s[0]
    for t in s[1:]: r=op(r,t,pathops.PathOp.UNION)
    return r
def Sub(a,*b):
    for t in b: a=op(a,t,pathops.PathOp.DIFFERENCE)
    return a
def I(a,b): return op(a,b,pathops.PathOp.INTERSECTION)
def ring(x0,y0,x1,y1,v=V,h=H):
    return Sub(E(x0,y0,x1,y1), E(x0+v,y0+h,x1-v,y1-h,.57))
def bar(x0,y0,x1,y1,w=V):   # batang diagonal, ujung rata
    return poly((x0,y0),(x0+w,y0),(x1+w,y1),(x1,y1))

# bentuk bersama
def bowl(x0,y0,x1,y1,v=V,h=H):    # perut kanan (B, D, P, R)
    r=min((x1-x0)*.75,(y1-y0)*.6); m=x1-r
    out=U(R(x0,y0,m,y1), I(E(m-r,y0,x1,y1),R(m,y0,x1,y1)))
    inn=U(R(x0+v,y0+h,m,y1-h), I(E(m-(x1-v-m),y0+h,x1-v,y1-h,.6),R(m,y0,x1,y1)))
    return Sub(out,inn)
def Ss(w,top):                    # huruf S
    h=H-8; m=top/2; v=V-10
    up=Sub(ring(0,m-h/2,w-12,top+O,v,h), R(w/2,m-h/2-20,w,top-h-30))
    lo=Sub(ring(8,-O,w,m+h/2,v,h), R(0,h+30,w/2,m+h/2+20))
    return U(up,lo)
def hump(x0,x1,top=X):            # lengkung n, m, h
    r=ring(x0,top-430,x1,top+O)
    return U(I(r,R(x0,top-200,x1,top+50)), R(x1-V,0,x1,top-200))
def nh(top): return U(R(0,0,V,top), hump(0,470))
def Cc(w,top):
    return Sub(ring(0,-O,w,top+O), poly((w/2,top/2),(w+60,top*.73),(w+60,top*.27)))

G={}
def g(ch,shape,w,l=S,r=S): G[ch]=(shape,w,l,r)

# KAPITAL
g('A',Sub(U(poly((0,0),(230,C),(410,C),(640,0),(465,0),(320,520),(175,0)),R(130,150,510,270)),R(-50,-99,0,0)),640,16,16)
g('B',U(bowl(0,C/2-H/2,510,C),bowl(0,0,545,C/2+H/2)),545,60)
g('C',Cc(590,C),565)
g('D',bowl(0,0,600,C),600,60,50)
g('E',U(R(0,0,V,C),R(0,C-H,470,C),R(0,290,430,290+H),R(0,0,480,H)),480,60,34)
g('F',U(R(0,0,V,C),R(0,C-H,470,C),R(0,265,420,265+H)),470,60,24)
g('G',U(Sub(ring(0,-O,610,C+O),poly((305,350),(700,350),(700,560))),R(320,230,610,360),R(610-V,60,610,360)),610,44,54)
g('H',U(R(0,0,V,C),R(420,0,584,C),R(0,285,584,285+H)),584,60,60)
g('I',R(0,0,V,C),V,60,60)
g('J',U(Sub(ring(0,-O,430,400),R(-9,200,430,500)),R(430-V,190,430,C)),430,24,58)
g('K',U(R(0,0,V,C),poly((V-10,320),(400,C),(595,C),(V-10,90)),poly((200,390),(330,480),(615,0),(420,0))),615,60,14)
g('L',U(R(0,0,V,C),R(0,0,455,H)),455,60,20)
g('M',U(R(0,0,V,C),R(586,0,750,C),poly((0,C),(190,C),(375,300),(560,C),(750,C),(440,80),(310,80))),750,56,56)
g('N',U(R(0,0,V,C),R(436,0,600,C),poly((0,C),(185,C),(600,0),(415,0))),600,60,60)
g('O',ring(0,-O,640,C+O),640)
g('P',U(R(0,0,V,C),bowl(0,230,545,C)),545,60,30)
g('Q',U(ring(0,-O,640,C+O),bar(390,230,520,-70)),684,44,26)
g('R',U(R(0,0,V,C),bowl(0,260,550,C),poly((230,300),(415,300),(580,0),(395,0))),580,60,26)
g('S',Ss(530,C),530)
g('T',U(R(0,C-H,520,C),R(178,0,342,C)),520,18,18)
g('U',U(Sub(ring(0,-O,576,520),R(-9,260,600,600)),R(0,250,V,C),R(576-V,250,576,C)),576,56,56)
g('V',poly((0,C),(178,C),(315,170),(452,C),(630,C),(405,0),(225,0)),630,14,14)
g('W',U(poly((0,C),(170,C),(270,190),(385,C),(515,C),(630,190),(730,C),(900,C),(725,0),(555,0),(450,450),(345,0),(175,0))),900,14,14)
g('X',U(bar(0,0,436,C,184),bar(436,0,0,C,184)),620,14,14)
g('Y',U(poly((0,C),(185,C),(305,440),(425,C),(610,C),(387,270),(223,270)),R(223,0,387,300)),610,10,10)
g('Z',U(R(20,C-H,510,C),R(0,0,520,H),poly((0,H-2),(320,C-H+2),(510,C-H+2),(195,H-2))),520,30,30)

# HURUF KECIL
bw=500
stemL=R(0,0,V,A); 
def round_(x0=0,x1=bw): return ring(x0,-O,x1,X+O,V-6,H-8)
g('a',U(Sub(ring(10,210,470,X+O,V,H-14),R(0,0,300,380)),R(470-V,0,470,370),ring(0,-O,400,335,V-12,H-22),R(250,0,470,60) if False else R(470-V,0,470,100)),470,32,52)
g('b',U(stemL,round_()),bw,58,36)
g('c',Cc(470,X),448,36,22)
g('d',U(R(bw-V,0,bw,A),round_()),bw,36,58)
g('e',U(Sub(ring(0,-O,490,X+O,V-8,H-18),poly((245,215),(540,215),(540,90))),R(100,215,440,320)),490,36,32)
g('f',U(R(70,0,70+V,600),I(ring(70,420,430,A+10),R(0,585,350,800)),R(0,X-H,340,X)),350,22,16)
g('g',U(round_(),R(bw-V,0,bw,X),Sub(ring(20,D-10,bw,150),R(0,-30,bw+9,200)),R(bw-V,-40,bw,40)),bw,36,58)
g('h',nh(A),470,58,54)
g('i',U(R(0,0,V,X),E(-6,590,V+6,766)),V,58,58)
g('j',U(R(80,-20,80+V,X),E(74,590,86+V,766),I(ring(-110,D-10,80+V,120),R(-20,-260,300,-20))),80+V,4,58)
g('k',U(R(0,0,V,A),poly((V-10,255),(300,X),(495,X),(V-10,60)),poly((170,270),(295,370),(510,0),(320,0))),510,58,10)
g('l',R(0,0,V,A),V,58,58)
g('m',U(R(0,0,V,X),hump(0,442),hump(442-V,720)),720,58,54)
g('n',nh(X),470,58,54)
g('o',ring(0,-O,510,X+O,V-6,H-8),510,34,34)
g('p',U(R(0,D,V,X),round_()),bw,58,36)
g('q',U(R(bw-V,D,bw,X),round_()),bw,36,58)
g('r',U(R(0,0,V,X),Sub(ring(0,150,440,X+O),R(V,0,500,385))),440,58,14)
g('s',Ss(440,X),440,30,30)
g('t',U(R(60,130,60+V,670),R(0,X-H,340,X),I(ring(60,-O,440,300),R(0,-30,340,150))),340,18,18)
g('u',U(R(0,200,V,X),R(470-V,0,470,X),I(ring(0,-O,440,400),R(0,-30,330,200))),470,54,58)
g('v',poly((0,X),(175,X),(260,150),(345,X),(520,X),(350,0),(170,0)),520,10,10)
g('w',poly((0,X),(160,X),(235,160),(320,X),(450,X),(535,160),(610,X),(770,X),(630,0),(470,0),(385,350),(300,0),(140,0)),770,10,10)
g('x',U(bar(0,0,330,X,180),bar(330,0,0,X,180)),510,12,12)
g('y',U(poly((0,X),(178,X),(350,0),(200,0)),poly((345,X),(520,X),(265,D),(90,D))),520,10,10)
g('z',U(R(10,X-H,420,X),R(0,0,430,H),poly((0,H-2),(230,X-H+2),(420,X-H+2),(200,H-2))),430,28,28)

# ANGKA
T=560
g('0',ring(0,-O,T,C+O),T)
g('1',U(R(190,0,354,C),poly((20,470),(20,600),(230,C),(354,C),(354,580))),354,50,70)
g('2',U(Sub(ring(10,300,500,C+O),R(0,0,500,506)),poly((0,H-2),(336,506),(500,506),(488,420),(205,H-2)),R(0,0,510,H)),510)
g('3',U(Sub(ring(10,320,490,C+O),R(-9,0,250,540)),Sub(ring(0,-O,520,440),R(-9,180,250,500)),R(170,320,300,440)),520,36,36)
g('4',U(R(350,0,514,C),R(0,150,600,280),poly((0,270),(300,C),(480,C),(180,270))),600,28,28)
g('5',U(R(50,C-H,490,C),poly((50,C),(214,C),(180,330),(30,330)),Sub(ring(0,-O,530,460),R(-9,150,180,330))),530,36,36)
six=U(ring(0,-O,540,450),R(0,220,V,416),Sub(I(ring(0,120,540,C+O),R(0,416,540,800)),R(300,0,600,540)))

g('6',six,540,38,38)
g('7',U(R(0,C-H,500,C),poly((310,C-H+2),(500,C-H+2),(255,0),(70,0))),500,28,28)
g('8',U(ring(30,310,510,C+O),ring(0,-O,540,430)),540,36,36)
nine=six.__class__(six); nine=pathops.Path()
six.draw(__import__('fontTools.pens.transformPen',fromlist=['x']).TransformPen(nine.getPen(),(-1,0,0,-1,540,C)))
g('9',nine,540,38,38)

# TANDA BACA
def dot(x=0,y=0): return E(x,y-8,x+180,y+172)
def com(x=0,y=0): return U(dot(x,y),poly((x+180,y+80),(x+90,y-150),(x+10,y-120),(x+90,y+20)))
g('.',dot(),180); g(',',com(),180)
g(':',U(dot(),dot(0,340)),180); g(';',U(com(),dot(0,340)),180)
g('!',U(dot(),poly((8,C),(172,C),(140,230),(40,230))),180,55,55)
g('?',U(dot(185),Sub(ring(0,330,460,C+O),R(-9,0,200,540)),R(200,220,350,420)),460,30,30)
g('-',R(0,220,280,350),280,50,50); g('–',R(0,230,480,340),480); g('_',R(0,-130,500,-30),500,0,0)
g("'",R(0,470,140,C+20),140,55,55); g('"',U(R(0,470,140,C+20),R(200,470,340,C+20)),340,55,55)
g('(',I(ring(0,-150,460,C+100,140,100),R(0,-200,190,900)),190,45,25)
g(')',I(ring(-270,-150,190,C+100,140,100),R(0,-200,190,900)),190,25,45)
g('+',U(R(0,260,420,390),R(145,110,275,540)),420)
g('=',U(R(0,360,420,480),R(0,170,420,290)),420)
g('/',bar(0,-80,260,C+40,150),410,10,10)

# ---- v0.2: bentuk ulang ----
def half(x0,y0,x1,y1,right=True):
    m=(x0+x1)/2
    return I(E(x0,y0,x1,y1),R(m,y0-9,x1+9,y1+9) if right else R(x0-9,y0-9,m,y1+9))
# a: perut bulat, bertemu batang dengan celah runcing di bawah (dibuat setelah fungsi path, lihat bawah)
# g dua tingkat
g('g',U(ring(15,160,455,X+O,150,100),ring(0,D-10,500,70,150,92),R(20,40,190,190),R(330,X-95,510,X)),510,30,20)
# J berbendera, Q berekor datar, y berkait
g('J',U(Sub(ring(0,-O,430,400),R(-9,200,430,500)),R(430-V,190,430,C),R(60,C-H,430,C)),430,24,58)
g('Q',U(ring(0,30,640,C+O),R(230,-90,660,35),R(260,0,420,90)),660,44,26)
g('y',U(poly((0,X),(180,X),(360,0),(200,0)),
        poly((345,X),(525,X),(325,-65),(255,-160),(175,D),(90,D),(90,-80),(150,-80),(190,-45))),525,10,10)
# ---- v0.3: pertemuan lengkung dan batang meruncing ----
def path(start,*seg):
    s=pathops.Path(); s.moveTo(*start)
    for q in seg:
        if len(q)==2: s.lineTo(*q)
        else: s.cubicTo(*q)
    s.close(); return s
def flip(sh,sx=1,sy=1,dx=0,dy=0):
    out=pathops.Path()
    sh.draw(TransformPen(out.getPen(),(sx,0,0,sy,dx,dy))); return out
J=V-6                                   # titik temu, sedikit masuk ke batang
RUNCING=.05                             # tebal lengkung di titik temu = 5% lebar badan huruf b
N=RUNCING*bw*2**.5                      # selisih tegak garis luar dan dalam (keduanya bersudut 45 derajat)
def shoulder(x1,x0=0,top=X,leg=0):      # bahu n h m: runcing di batang, penuh di kanan
    a,b=x0+J,x1; e=x0+V; m=a+(b-a)*.56; T=top+O; mi=a+(b-V-a)*.60; ti=T-H
    y=top-150; yi=y-N                   # tinggi titik temu (luar, dalam) di tepi batang
    return path((a,y-6),(e,y),
        (e+50,y+56, m-100,T, m,T), (m+(b-m)*.72,T, b,top-72, b,top-232), (b,leg), (b-V,leg), (b-V,top-240),
        (b-V,ti-52, mi+(b-V-mi)*.62,ti, mi,ti), (mi-46,ti, e+30,yi+29, e,yi), (a,yi-6))
def bowlL(w):                           # perut kanan b p; d q memakai cerminnya
    m=J+(w-J)*.47; T,B=X+O,-O; cy=X/2; xi=w-V+8; mi=V+(xi-V)*.56
    y=X-150; yi=y-N; z=X-y; zi=X-yi     # titik temu atas dan bawah, simetris
    out=path((J,y-6),(V,y),
        (V+50,y+56, m-96,T, m,T), (m+(w-m)*.68,T, w,cy+178, w,cy),
        (w,cy-178, m+(w-m)*.68,B, m,B), (m-96,B, V+50,z-56, V,z), (J,z+6))
    inn=path((J,yi-6),(V,yi),
        (V+30,yi+29, mi-50,T-H, mi,T-H), (mi+(xi-mi)*.7,T-H, xi,cy+118, xi,cy),
        (xi,cy-118, mi+(xi-mi)*.7,B+H, mi,B+H), (mi-50,B+H, V+30,zi-29, V,zi), (J,zi+6))
    return Sub(out,inn)
g('n',U(R(0,0,V,X),shoulder(470)),470,58,54)
g('h',U(R(0,0,V,A),shoulder(470)),470,58,54)
g('m',U(R(0,0,V,X),shoulder(442),shoulder(720,442-V)),720,58,54)
g('u',U(flip(shoulder(470),-1,-1,470,X),R(470-V,0,470,X)),470,54,58)
g('r',U(R(0,0,V,X),path((J,X-156),(V,X-150),(V+56,X-94,250,X+O,338,X+O),(378,X+O,410,X+4,438,X-12),(404,X-176),
    (384,X-164,356,X-158,326,X-158),(244,X-158,V+32,X-150-N+32,V,X-150-N),(J,X-156-N))),440,58,14)
g('b',U(R(0,0,V,A),bowlL(bw)),bw,58,36)
g('p',U(R(0,D,V,X),bowlL(bw)),bw,58,36)
g('d',U(R(bw-V,0,bw,A),flip(bowlL(bw),-1,1,bw)),bw,36,58)
g('q',U(R(bw-V,D,bw,X),flip(bowlL(bw),-1,1,bw)),bw,36,58)
# a
_perut=path((330,340),(130,340,0,288,0,162),(0,58,72,-O,176,-O),(232,-O,276,18,306,66),(330,66))
_rongga=path((308,224),(228,224,160,208,160,164),(160,126,184,108,220,108),(254,108,282,122,308,146))
g('a',U(Sub(ring(10,210,470,X+O,V,H-14),R(0,0,300,380)),Sub(U(R(306,0,470,376),_perut),_rongga)),470,32,52)
# k: leher ramping, bercelah runcing di batang
g('k',U(R(0,0,V,A),poly((V-2,212),(300,X),(505,X),(352,322),(520,0),(318,0),(226,192),(V-2,112))),515,58,10)
# kapital: takik runcing di pinggang dan pertemuan
def notch(ch,*pts):
    sh,wd,l,r=G[ch]; G[ch]=(Sub(sh,poly(*pts)),wd,l,r)
notch('R',(V,255),(V+92,255),(V,318))
notch('P',(V,225),(V+92,225),(V,288))
notch('B',(585,C/2+66),(462,C/2),(585,C/2-66))
g('K',U(R(0,0,V,C),poly((V-2,272),(400,C),(605,C),(372,398),(630,0),(418,0),(266,262),(V-2,148))),625,60,14)
g('5',U(R(56,C-H,492,C),poly((56,C),(220,C),(198,330),(40,330)),
    Sub(ring(0,-O,530,452),R(-9,150,265,470)),
    path((40,330),(92,420,180,452,300,452),(300,318),(250,318,214,306,192,282))),530,36,36)

# ---- karakter tambahan ----
def line(x0,y0,x1,y1,w):                # garis tebal miring, ujung tegak lurus arah
    dx,dy=x1-x0,y1-y0; n=(dx*dx+dy*dy)**.5; px,py=-dy/n*w/2,dx/n*w/2
    return poly((x0+px,y0+py),(x1+px,y1+py),(x1-px,y1-py),(x0-px,y0-py))
def circ(x0,y0,d,t): return ring(x0,y0,x0+d,y0+d,t,t)
g('%',U(circ(0,370,300,92),circ(420,-O,300,92),line(150,0,570,C,104)),720,30,30)
g('&',U(ring(60,330,430,C+O,132,112),ring(0,-O,470,420,150,128),line(215,395,590,20,160),R(390,230,600,350)),640,32,20)
g('@',U(Sub(ring(0,-150,860,C,92,84),R(600,-200,900,150)),ring(230,110,560,470,108,98),R(470,130,590,460),
    I(ring(470,110,700,330,112,90),R(470,0,900,220))),860,40,40)
g('#',U(line(150,0,250,C,96),line(390,0,490,C,96),R(20,420,600,532),R(0,170,580,282)),600,30,30)
g('*',U(line(170,390,170,C+20,88),line(36,478,304,632,88),line(36,632,304,478,88)),340,40,40)
S0=Ss(500,C-60)
g('$',U(flip(S0,dy=30),R(198,-70,302,100),R(198,600,302,770)),500,34,34)
g('<',poly((420,560),(420,420),(170,325),(420,230),(420,90),(0,268),(0,382)),420,40,40)
g('>',flip(G['<'][0],-1,1,420),420,40,40)
g('[',U(R(0,-130,130,C+60),R(0,C-40,260,C+60),R(0,-130,260,-30)),260,50,25)
g(']',flip(G['['][0],-1,1,260),260,25,50)
brace=U(path((300,C+60),(300,C-44),(214,C-52,204,C-90,204,C-150),(204,420),(204,340,160,300,90,285),(160,270,204,230,204,150),
    (204,-80),(204,-24,214,-18,300,-26),(300,-130),(120,-130,66,-70,66,40),(66,170),(66,212,48,230,0,232),(0,338),
    (48,340,66,358,66,400),(66,530),(66,640,120,C+60,300,C+60)))
g('{',brace,300,40,20); g('}',flip(brace,-1,1,300),300,20,40)
g('\\',bar(260,-80,0,C+40,150),410,10,10)
g('|',R(0,-150,110,C+60),110,70,70)
g('~',path((0,250),(20,380,80,420,150,420),(230,420,290,350,350,350),(385,350,405,375,420,430),(500,385),
    (480,255,420,215,350,215),(270,215,210,285,150,285),(115,285,95,260,80,205)),500,40,40)
g('^',poly((0,400),(150,C),(290,C),(440,400),(300,400),(220,570),(140,400)),440,30,30)
g('`',poly((0,C),(160,C),(250,560),(130,560)),250,40,40)
g('\u00d7',U(line(20,130,380,490,118),line(20,490,380,130,118)),400,40,40)
g('\u00f7',U(R(0,250,420,375),E(140,430,280,570),E(140,55,280,195)),420,40,40)
g('\u00b0',circ(0,410,290,85),290,40,40)
g('\u00b7',E(0,230,180,410),180,50,50); g('\u2022',E(0,160,310,470),310,60,60)
g('\u2026',U(dot(),dot(270),dot(540)),720,55,55)
g('\u2014',R(0,230,820,340),820,30,30)
q6=flip(com(),-1,-1,180,C-70)
g('\u2019',flip(com(),dy=C-152),180,45,45); g('\u2018',flip(com(),-1,-1,180,C+80),180,45,45)
g('\u201d',U(flip(com(),dy=C-152),flip(com(),dx=260,dy=C-152)),440,45,45)
g('\u201c',U(flip(com(),-1,-1,180,C+80),flip(com(),-1,-1,440,C+80)),440,45,45)

# BANGUN FONT
names={c:(c if c.isalpha() else 'uni%04X'%ord(c)) for c in G}
order=['.notdef','space']+list(names.values())
def tt(shape=None,dx=0):
    p=TTGlyphPen(None)
    if shape is not None:
        from fontTools.pens.transformPen import TransformPen
        q=pathops.simplify(shape,clockwise=True)
        q.draw(TransformPen(Cu2QuPen(p,1.0,reverse_direction=False),(1,0,0,1,dx,0)))
    return p.glyph()
glyphs={'.notdef':tt(Sub(R(50,0,450,C),R(120,70,380,630))),'space':tt()}
metrics={'.notdef':(500,50),'space':(230,0)}
# (tepi kiri, tepi kanan, lebar maju) tiap huruf dan angka, diukur dari Bricolage Grotesque 800 opsz 48
UKURAN={'0':(37,601,639),'1':(26,282,339),'2':(33.29577464788732,553,588),'3':(17,569,592),'4':(20,605,625),'5':(35,559,594),'6':(37,597,633),'7':(17,495,509),'8':(35,604,639),'9':(36,598,635),'A':(10,680,690),'B':(57,625,657),'C':(37,639.25,662),'D':(57,634,670),'E':(57,559,594),'F':(57,538,563),'G':(37,654,696),'H':(57,634,691),'I':(57,221,278),'J':(12,303,357),'K':(57,650,666),'L':(57,480,489),'M':(57,843,900),'N':(57,693,750),'O':(37,661,699),'P':(57,603,626),'Q':(37,661,698),'R':(57,637,658),'S':(32,599,628),'T':(15,538,553),'U':(54,636,689),'V':(10,651,661),'W':(17,949,965),'X':(13,666,679),'Y':(3,631,634),'Z':(29,537,565),'a':(28,535,573),'b':(51,589,618),'c':(28,544,558),'d':(29,567,619),'e':(28,540,566),'f':(17,382,395),'g':(16,562,583),'h':(51,565,609),'i':(37,228,264),'j':(-15,233,270),'k':(51,561,579),'l':(51,211,263),'m':(51,875,920),'n':(51,565,609),'o':(28,566,593),'p':(51,589,617),'q':(29,567,618),'r':(51,413,427),'s':(25,514,536),'t':(9,361,390),'u':(45,551,602),'v':(6,556,562),'w':(10,837,847),'x':(8,561,569),'y':(31,531,580),'z':(28,486,514)}
def warp(shape,c,sx,x0,dx):
    def fy(y):
        if not c.islower(): return y*660/700
        return y if y<=X else X+(y-X)*(711-X)/(750-X)
    out=pathops.Path()
    class P(BasePen):
        def _moveTo(s,a): out.moveTo(*t(a))
        def _lineTo(s,a): out.lineTo(*t(a))
        def _curveToOne(s,a,b,d): out.cubicTo(*t(a),*t(b),*t(d))
        def _qCurveToOne(s,a,b): out.quadTo(*t(a),*t(b))
        def _closePath(s): out.close()
    t=lambda p:((p[0]-x0)*sx+dx,fy(p[1]))
    shape.draw(P()); return out
for c,(s,w,l,r) in G.items():
    x0,_,x1,_=s.bounds
    fit=c.isalnum()
    if fit: a,b,adv=UKURAN[c]
    else: a,adv=l,round(l+x1-x0+r)
    gl=tt(warp(s,c,(b-a)/(x1-x0) if fit else 1,x0,a)); n=names[c]; glyphs[n]=gl
    gl.recalcBounds(None); metrics[n]=(adv,gl.xMin)
fb=FontBuilder(1000,isTTF=True)
fb.setupGlyphOrder(order)
cmap={ord(c):n for c,n in names.items()}; cmap[32]=cmap[160]='space'; 
# ---- huruf beraksen: huruf dasar + tanda, disusun di koordinat jadi ----
import unicodedata
from fontTools.pens.transformPen import TransformPen as TP
def mark(kind):   # tanda berpusat di x=0, dasar di y=0
    if kind=='\u0301': return poly((-85,0),(30,0),(140,150),(-25,150))
    if kind=='\u0300': return poly((-30,0),(85,0),(25,150),(-140,150))
    if kind=='\u0302': return poly((-175,0),(-55,150),(55,150),(175,0),(50,0),(0,66),(-50,0))
    if kind=='\u0308': return U(E(-165,5,-35,140),E(35,5,165,140))
    if kind=='\u0303': return path((-165,5),(-160,100,-120,140,-70,140),(-20,140,20,95,65,95),(90,95,105,110,110,145),(170,120),
        (165,40,120,0,65,0),(15,0,-25,45,-70,45),(-90,45,-100,30,-105,-5))
    if kind=='\u0327': return path((-35,10),(55,10),(30,-35),(95,-40,115,-75,115,-112),(115,-175,55,-205,-5,-205),(-45,-205,-75,-197,-95,-185),
        (-72,-122),(-55,-132,-35,-137,-15,-137),(10,-137,25,-126,25,-108),(25,-86,0,-78,-50,-82))
def outline(name):
    out=pathops.Path(); gl=glyphs[name]; gl.draw(out.getPen(),None); return out
dotless=Sub(outline('i'),R(-99,X+20,999,999))
for ch in 'ÀÁÂÃÄÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜàáâãäçèéêëìíîïñòóôõöùúûü':
    base,m=unicodedata.normalize('NFD',ch); bn=names[base]
    shape=dotless if base=='i' else outline(bn)
    x0,_,x1,_=shape.bounds; adv,_l=metrics[bn]
    y=0 if m=='\u0327' else (700 if base.isupper() else X+55)
    mk=pathops.Path(); mark(m).draw(TP(mk.getPen(),(.7 if base=='i' else 1,0,0,1,(x0+x1)/2,y)))
    n='uni%04X'%ord(ch); gl=tt(U(shape,mk)); gl.recalcBounds(None)
    glyphs[n]=gl; metrics[n]=(adv,gl.xMin); order.append(n); names[ch]=n
cmap={ord(c):n for c,n in names.items()}; cmap[32]=cmap[160]='space'
fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=950,descent=-250)
fb.setupNameTable(dict(familyName="DonatFont",styleName="Bold",fullName="DonatFont Bold",psName="DonatFont-Bold",version="Version 0.600"))
fb.setupOS2(sTypoAscender=950,sTypoDescender=-250,sTypoLineGap=0,usWinAscent=950,usWinDescent=250,usWeightClass=700,fsSelection=0x20,sxHeight=X,sCapHeight=C)
fb.setupPost(); fb.font['head'].macStyle=1
# ---- kerning ----
def cls(huruf): return '['+' '.join(n for c,n in names.items() if unicodedata.normalize('NFD',c)[0] in huruf)+']'
kern=[('A','TY',-60),('A','VW',-42),('TY','A',-60),('VW','A',-42),('A','vwy',-25),('L','TY',-80),('L','VW',-55),('L','y',-35),
 ('T','aceoqsdg',-70),('T','rmnuvwxyz',-45),('Y','aceoqsdg',-60),('VW','aceoqd',-35),('F','A',-45),('P','A',-55),('P','aeo',-20),
 ('TY','.,',-80),('VWFP','.,',-70),('r','.,',-55),('vwy','.,',-45),('K','OCGQ',-30),('OD','AVXY',-20),('R','TVY',-20),('k','eoq',-20)]
fea=''.join('pos %s %s %d;\n'%(cls(a),cls(b),v) for a,b,v in kern)
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
addOpenTypeFeaturesFromString(fb.font,'feature kern {\n'+fea+'} kern;')
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
fb.save('DonatFont-Bold.ttf')
f=TTFont('DonatFont-Bold.ttf'); f.flavor='woff2'; f.save('DonatFont-Bold.woff2')
print(len(order),'glyph')
