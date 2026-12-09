# Casual Latin spelling of Telugu text (machine transliteration via indic-transliteration, pip install indic-transliteration); a draft to proofread. Used for the on-screen phonetic lines (design-skill 0b).
import re, unicodedata
from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate
def phon(t):
    t=t.replace("‌","").replace("‍","")
    s=transliterate(t,sanscript.TELUGU,sanscript.ITRANS)
    s=re.sub(r"M(?=[pPbBm]|\s|$|[,.!?])","m",s).replace("M","n")
    s=s.replace("~n","n").replace(".n","n").replace("RRi","ru").replace("R^i","ru").replace("kSh","ksh").replace("j~n","gn").replace("chh","ch").replace("Ch","ch")
    s=s.replace("A","a").replace("I","ee").replace("U","oo").replace("E","e").replace("O","o").replace("T","t").replace("D","d").replace("N","n").replace("L","l").replace("Sh","sh").replace("S","sh").replace("R","r").replace("H","h").replace("~","")
    s=unicodedata.normalize("NFKD",s); s="".join(c for c in s if ord(c)<128)
    s=re.sub(r"aa+","a",s); s=re.sub(r"\s+"," ",s).strip()
    return s[:1].upper()+s[1:]
