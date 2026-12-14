"""Build the public projection from a single Google Sheets export. Python 3.10+."""
import datetime as dt
import io
import json
import math
from pathlib import Path
import posixpath
import re
import time
from urllib.parse import urlsplit
from urllib.request import urlopen
import xml.etree.ElementTree as ET
from zipfile import ZipFile
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
SHEET = "https://docs.google.com/spreadsheets/d/1DU2OiGm86yy1-XLTquq-9s4lZpn2R1_9b5Z7z0tzIeY"
IST = ZoneInfo("Europe/Istanbul")

# Publish only known fields. Never copy arbitrary new columns or whole workbooks.
HOMES = {
    "Firma": "firm",
    "Proje": "project",
    "Daire": "unit",
    "Satış durumu": "status",
    "Fiyat (€)": "price",
    "Son kontrol (TR)": "lastCheckedAt",
    "Kaynak bağlantısı": "source",
    "Belge adı veya kaynak açıklaması": "sourceText",
    "Harita kartı": "card",
    "Stok kaydı": "register",
    "Bölge": "area",
    "Adres": "address",
    "Kat": "floor",
    "Oda düzeni": "layoutLabel",
    "Yatak odası": "bedrooms",
    "Banyo": "bathrooms",
    "Toplam (m²)": "total",
    "İç alan (m²)": "internal",
    "Dış alan (m²)": "outdoor",
    "Balkon (m²)": "balconyArea",
    "Çatı terası (m²)": "rooftopArea",
    "Konut tipi": "unitType",
    "Otopark": "parking",
    "Depo": "storage",
    "Projede otopark": "projectParking",
    "Isıtma": "heating",
    "Enerji sınıfı": "energyClass",
    "Teslim bilgisi": "delivery",
    "Teslim tarihi": "deliveryDate",
    "Kira koşulu": "rental",
    "Golden Visa": "gv",
    "Golden Visa notu": "visaNote",
    "Firmadaki durum": "sourceStatus",
    "Kaynak sekmesi": "sourceTab",
    "Belge tarihi": "sourceDocumentDate",
    "Firma listesinde mi?": "stockListed",
    "Stok dayanağı": "stockBasis",
    "Kaynak kontrol notu": "freshness",
    "Daire notu": "dataNote",
    "Belge notu": "sourceNote",
    "Önceki durum": "previousStatus",
    "Kaynak değişikliği (TR)": "sourceModifiedAt",
    "Broşür veya medya": "media",
    "Google Maps": "mapUrl",
    "Enlem": "lat",
    "Boylam": "lng",
    "Konum hassasiyeti": "precision",
    "Yaklaşık konum mu?": "locationApproximate",
    "Konum kaynağı": "locationSource",
    "Konum açıklaması": "locationDetails",
    "Şehir": "city",
    "Ülke": "country",
    "Sözleşme imzası": "contractSigning",
    "İnşaat başlangıcı": "constructionStart",
    "Kira başlangıcı": "rentalStart",
    "Kira bitişi": "rentalEnd",
    "Mülk yönetimi": "propertyManagement",
    "Kira kaynağı": "rentalSource",
    "Kalıcı kimlik": "id",
}
IMAGES = {
    "Firma": "firm",
    "Proje": "project",
    "Daire": "unit",
    "Dış görünüm": "exterior",
    "İç mekân": "interior",
    "Ek görsel veya plan": "secondary",
    "Ek görsel adı": "secondaryLabel",
    "Görsel kaynağı": "source",
    "İç mekân kaynağı": "interiorSource",
    "Görsel türü": "sourceKind",
    "İç mekân türü": "interiorKind",
    "Gösterim sırası": "galleryOrder",
    "Görsel ayarı": "galleryFit",
}
STATUSES = {"Available", "Reserved", "Booked", "On Hold", "Under Offer", "Locked",
            "Sold", "Check", "Check Availability"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read_book(content):
    # One export keeps tabs at the same revision. Read scalar values, never execute formulas.
    tabs = {}
    with ZipFile(io.BytesIO(content)) as z:
        require(sum(f.file_size for f in z.infolist()) < 128_000_000, "Dosya çok büyük")
        shared = ["".join(t.text or "" for t in si.iterfind(".//{*}t"))
                  for si in ET.fromstring(z.read("xl/sharedStrings.xml"))]
        targets = {e.get("Id"): posixpath.normpath(posixpath.join("xl", e.get("Target"))).lstrip("/")
                   for e in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
        for tab in ET.fromstring(z.read("xl/workbook.xml")).findall(".//{*}sheet"):
            name = tab.get("name")
            if name not in ("Konutlar", "Firmalar", "Görseller", "Koşullar"):
                continue
            path = targets[next(v for k,v in tab.attrib.items() if k.endswith("}id"))]
            rows = tabs[name] = {}
            for row in ET.fromstring(z.read(path)).findall(".//{*}row"):
                line = {}
                for cell in row.findall("{*}c"):
                    ref = cell.get("r")
                    col = ref.rstrip("0123456789")
                    value = cell.findtext("{*}v")
                    kind = cell.get("t", "n")
                    if kind == "inlineStr":
                        value = "".join(e.text or "" for e in cell.findall(".//{*}t"))
                    if value in (None, ""):
                        continue
                    if kind == "s":
                        value = shared[int(value)]
                    elif kind == "n":
                        n = float(value)
                        value = int(n) if n.is_integer() else n
                    elif kind == "b":
                        value = value == "1"
                    elif kind == "e":
                        # Summary and derived columns are not data sources.
                        if name == "Konutlar" and (len(col), col) > (2,"BH"):
                            continue
                        if name == "Firmalar" and col in "CDEFGH":
                            continue
                        raise ValueError(f"{name} {ref}: hücre hatası")
                    if value != "":
                        line[col] = value
                if line:
                    rows[int(row.get("r"))] = line
    return tabs


def records(rows, fields):
    header = rows[5]
    mapping = {k: fields[v] for k,v in header.items() if v in fields}
    require(len(mapping) == len(fields) and set(mapping.values()) == set(fields.values()),
            "Eksik veya tekrarlanan sütun başlığı")
    for i, line in sorted(rows.items()):
        if i <= 5:
            continue
        result = {field: line[c] for c, field in mapping.items()
                  if c in line and field not in ("card","register")}
        if result:
            yield i, result



def number(v, context, low=0, high=math.inf):
    require(type(v) in (int, float) and math.isfinite(v) and low <= v <= high,
            f"{context}: beklenen aralıkta bir sayı girin")
    return v


def date_text(v, timestamp=False):
    if isinstance(v, str):
        if v == "undated":
            return v
        try:
            d = dt.datetime.fromisoformat(v.replace("Z", "+00:00"))
        except ValueError:
            d = dt.datetime.strptime(v, "%d.%m.%Y")
    else:
        d = dt.datetime(1899, 12, 30) + dt.timedelta(days=number(v, "Tarih", 1, 300000))
    if not timestamp or (d.time() == dt.time() and not d.tzinfo):
        return d.date().isoformat()
    if not d.tzinfo:
        d = d.replace(tzinfo=IST)
    return d.astimezone(dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00","Z")


def link(v):
    parts = urlsplit(str(v))
    require(parts.scheme in ("https","http") and parts.hostname and not parts.username,
            "Bağlantı http veya https ile başlamalı")
    return str(v)


def location(row, name):
    number(row.get("lat"), name+" enlem", -90, 90)
    number(row.get("lng"), name+" boylam", -180, 180)


def homes(rows, status):
    seen = set()
    output = []
    for i,r in records(rows, HOMES):
        ctx = f"Konutlar {i}"
        for key in ("firm","project","unit"):
            r[key] = str(r.get(key, "")).strip()
            require(r[key], ctx+" eksik firma, proje veya daire")
        r["id"] = str(r.get("id") or "|".join(r[k] for k in ("firm","project","unit"))).strip()
        require(r["id"] and r["id"] not in seen, ctx+" geçersiz veya mükerrer kimlik")
        seen.add(r["id"])
        code = str(r.get("status","")).strip()
        r["status"] = status.get(code, code)
        require(r["status"] in STATUSES, ctx+" satış durumu eksik veya tanınmıyor")
        for key in ("bedrooms","bathrooms","total","internal","outdoor","balconyArea","rooftopArea","price"):
            if key in r:
                number(r[key], ctx+" "+key)
        r.setdefault("price", None)
        if "lat" not in r and "lng" not in r:
            r.update(lat=None, lng=None, locationPending=True)
        else:
            location(r,ctx)
        for key in ("stockListed","locationApproximate"):
            if key in r:
                val = {"Evet":True,"Hayır":False}.get(r[key],r[key])
                require(type(val) is bool, ctx+" Evet veya Hayır girin")
                r[key] = val
        for key in ("deliveryDate","lastCheckedAt","sourceDocumentDate","sourceModifiedAt"):
            if key in r:
                r[key] = date_text(r[key], key.endswith("At"))
        for key in ("delivery","contractSigning","constructionStart","rentalStart","rentalEnd"):
            if isinstance(r.get(key), (float,int)):
                r[key] = dt.date.fromisoformat(date_text(r[key])).strftime("%d.%m.%Y")
        if "deliveryDate" in r and "delivery" not in r:
            r["delivery"] = dt.date.fromisoformat(r["deliveryDate"]).strftime("%d.%m.%Y")
        if "source" in r:
            link(r["source"])
        if "sourceText" in r:
            if "source" in r:
                r["stockDocument"] = r["source"]
            r["source"] = str(r.pop("sourceText"))
        for key in ("locationSource","mapUrl"):
            if key in r:
                link(r[key])
        for key in ("floor","rental","storage","parking","layoutLabel","address","area"):
            if key in r:
                r[key] = str(r[key])
        output.append(r)
    require(output, "Boş konut listesi")
    return sorted(output, key=lambda x:x["id"])


def gallery(rows):
    groups = {}
    for i,im in records(rows,IMAGES):
        f,p = str(im.pop("firm","")).strip(),str(im.pop("project","")).strip()
        unit = str(im.pop("unit","")).strip()
        require(f and p, f"Görseller {i}: firma veya proje eksik")
        group = groups.setdefault((f,p),{})
        require(unit not in group, f"Görseller {i}: mükerrer daire veya proje")
        for key in ("exterior","interior","secondary","source","interiorSource"):
            if key in im:
                link(im[key])
        if "galleryOrder" in im:
            order = [s.strip() for s in im["galleryOrder"].split(",")]
            require(set(order) <= {"exterior","interior","secondary"}, "Görsel sırası geçersiz")
            im["galleryOrder"] = order
        group[unit] = im
    output = []
    for (firm,project),group in sorted(groups.items()):
        item = {"firm":firm,"project":project,**group.pop("",{})}
        if group:
            item["unitImages"] = dict(sorted(group.items()))
        output.append(item)
    require(output, "Görseller eksik")
    return output



def build(book):
    config = book["Koşullar"]
    labels = {config[n]["C"]:config[n]["B"] for n in range(45,54)}
    require(set(labels) == STATUSES and len(set(labels.values())) == 9, "Satış kodları eksik")
    rows = homes(book["Konutlar"], {v:k for k,v in labels.items()})
    companies = sorted({r["firm"] for r in rows})
    sources,colors = {},{}
    for i,line in sorted(book["Firmalar"].items()):
        if i <= 5:
            continue
        firm = line.get("B")
        if firm == "Toplam":
            break
        if not firm:
            continue
        if line.get("J"):
            sources.setdefault(firm,[]).append({"label":line.get("I","Firma bağlantısı"),"url":link(line["J"])})
        if line.get("K"):
            require(re.fullmatch(r"#[0-9A-Fa-f]{6}",line["K"]), f"Firmalar K{i}: renk geçersiz")
            colors[firm] = line["K"]
    pois = []
    require(config[58].get("B") == "Haritadaki önemli noktalar","Konum başlığı eksik")
    for i,line in sorted(config.items()):
        if i>58 and line.get("B"):
            point = dict(name=line["B"],lat=line.get("C"),lng=line.get("D"))
            location(point, f"Koşullar {i}")
            pois.append(point)
    rates = {}
    for i in range(6,34):
        line = config.get(i,{})
        if not line.get("B"):
            continue
        rule = {}
        if "C" in line:
            rule["rate"] = number(line["C"],f"Koşullar C{i}",0,1)
        if "E" in line:
            rule["years"] = number(line["E"],f"Koşullar E{i}")
        if "F" in line or "G" in line:
            low = number(line.get("F"),f"Koşullar F{i}")
            rule["monthlyRange"] = [low, number(line.get("G"),f"Koşullar G{i}",low)]
        if line.get("D") == "Harita varsayımı":
            rule["assumed"] = True
        key = str(line["B"])
        require(key not in rates, f"Koşullar B{i}: mükerrer kira koşulu")
        rates[key] = rule
    settings = {k:number(config[n]["C"],f"Koşullar C{n}",0,1) for n,k in
                enumerate(("defaultRent","costMin","costMax","support"),35)}
    require(settings["costMin"] <= settings["costMax"],"Masraf aralığı ters")
    settings["priceFloor"] = number(config[39]["C"],"Koşullar C39")
    settings["rentals"] = rates
    settings["statuses"] = labels
    return dict(schemaVersion=1,sourceSheet=SHEET, firms=companies,unitCount=len(rows),
                firmSources=sources,records=rows,firmColors=colors,pois=pois,
                projectImages=gallery(book["Görseller"]),settings=settings)


def fetch():
    for attempt in range(3):
        try:
            with urlopen(SHEET+"/export?format=xlsx&v="+str(time.time_ns()), timeout=60) as response:
                payload = response.read(20_000_001)
            require(payload.startswith(b"PK") and len(payload)<=20_000_000, "Google tablosu okunamadı")
            return payload
        except (OSError,ValueError):
            if attempt == 2:
                raise
            time.sleep(5*(attempt+1))



def main():
    path = ROOT/"stock.json"
    raw = path.read_bytes()
    old = json.loads(raw)
    current = build(read_book(fetch()))
    print(f"{current['unitCount']} konut, {len(current['firms'])} firma, "
          f"{len(current['projectImages'])} proje galerisi")
    old.pop("generatedAt",None)
    if current == old:
        print("Yayın zaten güncel.")
        return
    current = {"generatedAt":dt.datetime.now(dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00","Z"),**current}
    def encode(obj):
        return json.dumps(obj, ensure_ascii=False, separators=(",",":"),allow_nan=False)
    parts = []
    for key, value in current.items():
        body = "[\n"+",\n".join(map(encode,value))+"\n]" if isinstance(value,list) else encode(value)
        parts.append(encode(key)+":"+body)
    text = "{\n"+",\n".join(parts)+"\n}\n"
    require(json.loads(text)==current, "Yayın verisi eksik")
    (ROOT/"stock.last-good.json").write_bytes(raw)
    path.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
