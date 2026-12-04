import re,unicodedata,sys
sys.path.insert(0,'/tmp/claude-1000/g10/bin')
from build import norm
for f,k,a,b in [('iija.txt','36,000,000,000',150,80),('dl/narp_fy26.html.txt','928.6',80,120)]:
    t=norm(open('/tmp/claude-1000/g10/'+f).read()); j=t.find(k); print(repr(t[j-a:j+b]))
