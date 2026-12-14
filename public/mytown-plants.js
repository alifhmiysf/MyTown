/* MyTown — 297 jenis tanaman 3D baru (+13 lama) + katalog Toko Tani. Muat SEBELUM mytown-farm.js */
(function(){'use strict';
if(!window.THREE)return;
/* id|nama|kat|bentuk|tinggi|lebar|daun|warnaDaun|buah|warnaBuah|ukBuah|varian|hargaBibit */
const DATA=`
apel|Apel|B|tree|2.3|.8|ov|3f8a34|ball|d8322c|.13|round|25000
jeruk|Jeruk|B|tree|1.9|.7|ov|1f6b2a|ball|f59016|.12|dome|18000
lemon|Lemon|B|tree|1.8|.65|ln|3d8c3a|pear|f4d81c|.11|open|17000
nipis|Jeruk Nipis|B|shrub|1.1|.55|sm|2f7a2c|ball|8cbf26|.08|.|9000
bali|Jeruk Bali|B|tree|2.4|.8|ov|246b30|ball|c9d65a|.24|round|26000
jambubiji|Jambu Biji|B|tree|2.0|.7|ov|5d9440|ball|a9cf52|.14|open|15000
jambuair|Jambu Air|B|tree|2.3|.75|ln|2e7a30|bell|e4485e|.11|dome|16000
jambubol|Jambu Bol|B|tree|2.6|.7|ln|1c5c28|bell|8e1f3c|.16|cone|19000
rambutan|Rambutan|B|tree|2.5|.9|ov|2c6e2a|hairy|d92b28|.11|dome|28000
durian|Durian|B|tree|3.2|.8|ln|37702c|spiky|9aa832|.27|cone|60000
mangga2|Mangga Arumanis|B|tree|2.6|.95|ln|22602a|oval|7fae3a|.19|round|35000
kweni|Kweni|B|tree|2.9|.8|ln|1e5526|oval|c6b032|.18|column|30000
alpukat|Alpukat|B|tree|2.8|.75|ov|2b6a2e|pear|2f5a22|.17|column|30000
nangka|Nangka|B|tree|2.7|.8|ov|245a24|knob|b8b23a|.32|round|32000
cempedak|Cempedak|B|tree|2.5|.7|ov|3a6c2c|knob|a8922c|.24|cone|30000
sirsak|Sirsak|B|tree|2.0|.6|ov|1f6030|spiky|4f8a30|.2|open|18000
srikaya|Srikaya|B|shrub|1.4|.65|ln|548c3c|knob|92b86a|.13|.|12000
belimbing|Belimbing|B|tree|2.1|.7|cp|4c8e34|star|efc42a|.14|weep|17000
belimbingwuluh|Belimbing Wuluh|B|tree|2.0|.55|cp|6aa23c|long|9cc244|.11|open|11000
manggis|Manggis|B|tree|2.4|.65|ov|163f1e|ball|4a1440|.12|cone|34000
duku|Duku|B|tree|2.5|.7|ov|33702e|grape|d8c27a|.07|column|28000
langsat|Langsat|B|tree|2.3|.65|cp|447a30|grape|c8a85a|.065|open|26000
kelengkeng|Kelengkeng|B|tree|2.3|.85|cp|2a5e2a|grape|b98a4a|.06|dome|30000
leci|Leci|B|tree|2.2|.8|ln|316a34|grape|d63a50|.075|dome|36000
sawo|Sawo|B|tree|2.2|.7|ov|245526|oval|8a5a30|.12|layer|20000
salak|Salak|B|palm|1.5|.9|cp|3d7a2c|grape|6a2c1a|.09|rattan|22000
pisang|Pisang Ambon|B|banana|2.3|.9|.|58a838|cres|e8cc30|.16|.|14000
pisangraja|Pisang Raja|B|banana|2.7|1.0|.|3f9030|cres|f0a820|.19|.|17000
pisangkepok|Pisang Kepok|B|banana|2.5|.95|.|6aaa4a|cres|a8c038|.17|.|15000
pisangbarang|Pisang Barangan|B|banana|2.0|.8|.|8ab848|cres|f4e060|.13|.|13000
pepaya|Pepaya|B|papaya|2.3|.75|pm|4a9a38|oval|e8922a|.18|.|12000
pepayacalina|Pepaya California|B|papaya|1.6|.65|pm|62a846|oval|8cae30|.15|.|14000
nanas|Nanas|B|pineapple|.9|.6|gr|5a8a4a|oval|e0a21c|.2|.|9000
nanasmadu|Nanas Madu|B|pineapple|.7|.5|gr|7a9a3a|oval|f2c22a|.16|.|11000
anggur|Anggur Hijau|B|vine|1.6|.6|pm|5c9c38|grape|b4cc54|.065|.|24000
anggurmerah|Anggur Merah|B|vine|1.7|.6|pm|3f7a2c|grape|8c1c3c|.075|.|26000
markisa|Markisa|B|vine|1.6|.65|pm|2f7a34|ball|5c2a5a|.11|.|13000
kiwi|Kiwi|B|vine|1.7|.65|ht|4a7a30|oval|8a6a34|.1|.|28000
stroberi|Stroberi|B|rosette|.35|.45|sr|3a8a2c|cone|e02428|.08|.|8000
semangka|Semangka|B|creeper|.35|.7|pm|4c8a3a|stripe|2f7a2a|.28|.|11000
semangkakuning|Semangka Kuning|B|creeper|.35|.65|cp|6a9a44|stripe|c8b830|.23|.|13000
melon|Melon|B|creeper|.35|.65|rd|5a9a40|netted|cfd49a|.21|.|12000
blewah|Blewah|B|creeper|.35|.65|ht|74a846|rib|e8b04a|.22|.|9000
timunsuri|Timun Suri|B|creeper|.3|.65|ht|88b850|long|e8dc6a|.27|.|9000
buahnaga|Buah Naga|B|dragon|1.5|.7|.|3a8a4a|oval|e0246a|.16|d0246a|22000
kersen|Kersen|B|tree|2.0|.9|sr|64a040|berry|d0283a|.05|layer|8000
delima|Delima|B|shrub|1.5|.6|ln|4a8a34|ball|b4202c|.14|.|18000
ara|Buah Tin|B|shrub|1.4|.7|pm|3c8034|pear|6a3a5a|.11|.|30000
zaitun|Zaitun|B|tree|1.9|.7|ln|8a9a72|oval|3c3a2a|.06|open|40000
kurma|Kurma|B|palm|2.8|1.0|cp|7a9a6a|grape|b06a1c|.07|date|55000
markisakuning|Markisa Kuning|B|vine|1.5|.6|pm|5aa040|ball|eac430|.12|.|12000
matoa|Matoa|B|tree|2.9|.85|cp|2c6430|oval|7a2a24|.09|layer|38000
kecapi|Kecapi|B|tree|2.7|.75|ov|527a2a|ball|d8a832|.14|column|16000
gandaria|Gandaria|B|tree|2.4|.7|ln|1f6a34|ball|e8b830|.1|weep|18000
kedondong|Kedondong|B|tree|2.6|.6|cp|6c9c3c|oval|b0b430|.12|open|12000
cermai|Cermai|B|tree|1.9|.65|cp|80b048|berry|d8e08a|.055|weep|9000
bidara|Bidara|B|tree|1.8|.75|rd|5c8c48|ball|a87a2a|.07|open|15000
mulberry|Murbei|B|shrub|1.5|.65|sr|4c9434|cherry|3a0c28|.06|.|11000
bluberi|Blueberry|B|shrub|.8|.5|sm|4a7a50|berry|3a4aa0|.06|.|20000
rasberi|Raspberry|B|shrub|1.0|.55|sr|5a8c3a|cherry|c82050|.07|.|18000
ceri|Ceri|B|tree|2.0|.75|sr|3c7a30|cherry|b4101c|.065|round|42000
persik|Persik|B|tree|1.9|.8|ln|58943a|ball|f09078|.13|open|30000
pir|Pir|B|tree|2.4|.65|ov|468030|pear|c8c848|.15|cone|32000
plum|Plum|B|tree|1.9|.7|ov|54303a|ball|58184a|.09|round|30000
kesemek|Kesemek|B|tree|2.3|.7|ov|6a8a2c|ball|ee6a14|.13|layer|26000
cabairawit|Cabai Rawit|S|shrub|.7|.4|sm|3a8c30|chili|e83018|.045|.|5000
cabaihijau|Cabai Hijau|S|shrub|.9|.5|ln|2c7a28|chili|54a020|.075|.|5000
paprika|Paprika|S|shrub|.85|.5|ov|3f8c34|bell|d81c10|.14|.|12000
paprikakuning|Paprika Kuning|S|shrub|.95|.45|ov|59a040|bell|f2c010|.13|.|12000
tomatceri|Tomat Ceri|S|vine|1.3|.45|sr|4c9436|cherry|e83a20|.055|.|7000
terongbulat|Terong Bulat|S|shrub|.8|.6|wv|567a4a|ball|a8c87a|.12|.|5000
terongbelanda|Terong Belanda|S|tree|1.7|.6|ht|4c8a40|oval|a8241c|.09|open|12000
leunca|Leunca|S|shrub|.6|.45|ov|468a38|berry|28301c|.045|.|3000
wortelungu|Wortel Ungu|S|root|.5|.35|cp|4a8a34|long|5c2468|.1|.|6000
lobak|Lobak|S|root|.5|.45|wv|5aa040|long|f0ede0|.14|.|4000
bit|Bit Merah|S|root|.45|.4|ov|4a7a30|ball|7a1030|.13|.|6000
radis|Radis|S|root|.3|.3|wv|62a844|ball|e03050|.08|.|3000
bawangputih|Bawang Putih|S|root|.6|.25|gr|7aa868|bulb|ece6d8|.11|.|6000
bawangbombay|Bawang Bombay|S|root|.7|.3|gr|5c9a54|bulb|c8883a|.15|.|7000
bawangdaun|Daun Bawang|S|grass|.7|.3|gr|54a048|-|.|.|onion|3000
seledri|Seledri|S|rosette|.55|.4|cp|5cae3c|-|.|.|stalk|4000
peterseli|Peterseli|S|bush|.4|.4|sr|2e8a2a|-|.|.|curl|5000
sawi|Sawi Hijau|S|rosette|.55|.45|wv|5aac3a|-|.|.|stalk|3000
sawiputih|Sawi Putih|S|head|.6|.4|wv|b8d878|-|.|.|tall|4000
pakcoy|Pakcoy|S|rosette|.38|.4|rd|2f8a38|-|.|.|fat|3000
kailan|Kailan|S|rosette|.5|.45|ov|4a7a5a|-|.|.|flower|4000
kubis|Kubis|S|head|.45|.55|rd|8ab870|-|.|.|.|5000
kubisungu|Kubis Ungu|S|head|.42|.5|rd|6a3a7a|-|.|.|.|7000
kembangkol|Kembang Kol|S|head|.55|.55|ov|6a9a5a|-|.|.|cauli|7000
brokoli|Brokoli|S|head|.6|.55|wv|4a7a54|-|.|.|broc|8000
romaine|Selada Romaine|S|head|.55|.35|ln|6ab83c|-|.|.|tall|4000
seladamerah|Selada Merah|S|rosette|.3|.45|wv|8a3a44|-|.|.|.|4000
kale|Kale Keriting|S|papaya|.9|.45|wv|3a6a50|-|.|.|.|8000
kemangi|Kemangi|S|bush|.55|.4|ov|6ab448|-|.|.|flower|2000
kenikir|Kenikir|S|bush|.8|.4|cp|4c9c38|-|.|.|flower|2000
kelor|Kelor|S|tree|2.0|.5|cp|70b840|long|6a8a30|.16|open|5000
katuk|Katuk|S|shrub|1.2|.4|ov|2a7a30|-|.|.|.|3000
singkongdaun|Daun Pepaya Jepang|S|shrub|1.4|.55|pm|3c9440|-|.|.|.|3000
genjer|Genjer|S|aquatic|.6|.45|ov|7ab840|-|.|.|flower|2000
selada_air|Selada Air|S|aquatic|.3|.5|rd|48a038|-|.|.|.|3000
asparagus|Asparagus|S|grass|1.0|.45|nd|5a9a5a|-|.|.|spear|14000
rebung|Rebung Betung|S|bamboo|1.3|.45|ln|6a9a3a|-|.|.|shoot|8000
mentimun|Mentimun|S|vine|1.3|.55|pm|5a9c3c|long|4c8a2a|.19|.|4000
pare|Pare|S|vine|1.25|.55|pm|6ab040|knob|8cc044|.13|.|4000
labusiam|Labu Siam|S|vine|1.45|.65|ht|70a848|pear|a8cc70|.13|.|4000
oyong|Oyong|S|vine|1.55|.55|pm|528c34|long|3c6c24|.27|.|4000
labuair|Labu Air|S|vine|1.5|.65|rd|64a050|pear|b8d89a|.2|.|5000
labukuning|Labu Kuning|S|creeper|.4|.75|ht|3f8030|rib|e8861c|.27|.|7000
labumadu|Labu Madu|S|creeper|.4|.65|ht|5a9446|pear|d8b078|.2|.|8000
zukini|Zukini|S|rosette|.55|.6|pm|467c3c|long|2a5a20|.2|.|9000
kacangpanjang|Kacang Panjang|S|vine|1.7|.45|ht|4a9430|pod|6aa030|.3|.|4000
buncis|Buncis|S|bush|.6|.45|ht|58a040|pod|82b834|.17|.|5000
kapri|Kapri|S|vine|1.1|.4|ov|78b458|pod|a0d060|.12|.|6000
kecipir|Kecipir|S|vine|1.5|.5|ov|3c8838|pod|90c850|.21|.|4000
petai|Petai|S|tree|3.1|.85|cp|54903c|pod|5a8a28|.36|umbrella|22000
jengkol|Jengkol|S|tree|2.7|.75|ov|2c5c28|ball|4a2a22|.11|umbrella|20000
jamurtiram|Jamur Tiram|S|mushroom|.45|.45|.|d8d2c4|-|.|.|oyster|9000
jamurmerang|Jamur Merang|S|mushroom|.3|.45|.|7a6a58|-|.|.|straw|8000
jamurkancing|Jamur Kancing|S|mushroom|.25|.4|.|f0ead8|-|.|.|button|8000
jamurshitake|Jamur Shiitake|S|mushroom|.4|.45|.|7a4a28|-|.|.|shiitake|12000
jamurkuping|Jamur Kuping|S|mushroom|.4|.4|.|4a2418|-|.|.|ear|7000
jamurenoki|Jamur Enoki|S|mushroom|.45|.3|.|f4ecd0|-|.|.|enoki|10000
padiketan|Padi Ketan|P|grass|.85|.45|gr|7aaa34|-|e8e0c0|.|rice|4000
padimerah|Padi Merah|P|grass|1.0|.45|gr|5a9a3a|-|a8483a|.|rice|5000
padihitam|Padi Hitam|P|grass|.9|.45|gr|54406a|-|2a1a30|.|rice|6000
gandum|Gandum|P|grass|.95|.4|gr|8aaa4a|-|e0b84a|.|wheat|5000
jelai|Jelai Barley|P|grass|.75|.4|gr|9ab85a|-|d8c878|.|barley|5000
oat|Oat|P|grass|.9|.45|gr|6a9c5a|-|d8d0a0|.|oat|5000
sorgum|Sorgum|P|grass|1.7|.45|gr|4c8c38|-|a84a20|.|sorghum|5000
jawawut|Jawawut|P|grass|1.1|.4|gr|74a440|-|c8a030|.|millet|4000
jagungmanis|Jagung Manis|P|maize|1.7|.55|gr|5cae3a|ear|f8dc50|.13|.|7000
jagungungu|Jagung Ungu|P|maize|2.0|.55|gr|4a6a3a|ear|5c2464|.13|.|9000
jagungpulut|Jagung Pulut|P|maize|1.5|.5|gr|78a844|ear|f0ecd0|.11|.|6000
kedelai|Kedelai|P|bush|.75|.4|ov|6a9a38|pod|a89040|.09|.|4000
kacangtanah|Kacang Tanah|P|ground|.35|.5|cp|64a438|pod|d0a868|.1|.|5000
kacanghijau|Kacang Hijau|P|bush|.6|.4|ht|4c9434|pod|34402a|.13|.|4000
kacangmerah|Kacang Merah|P|bush|.55|.45|ht|3c7c30|pod|982830|.14|.|5000
kacangtunggak|Kacang Tunggak|P|bush|.5|.5|ln|58923c|pod|c8b890|.19|.|4000
edamame|Edamame|P|bush|.65|.45|ov|4aa034|pod|70b840|.11|.|6000
singkong|Singkong|P|cassava|1.9|.65|pm|3a7c30|long|7a5030|.3|.|5000
ubijalar|Ubi Jalar|P|creeper|.3|.6|ht|4c8a3c|long|a0325a|.17|.|4000
ubiungu|Ubi Ungu|P|creeper|.3|.6|pm|5a4a5a|long|5a206a|.18|.|5000
talas|Talas|P|large|1.0|.7|ar|3f8c3c|ball|6a4a34|.14|.|6000
talasbeneng|Talas Beneng|P|large|1.7|.85|ar|5aa844|ball|b89850|.18|.|9000
porang|Porang|P|large|1.2|.7|cp|4a7c3c|ball|8a6a48|.2|.|15000
suweg|Suweg|P|large|.8|.65|cp|6a9a50|ball|7a5a40|.16|.|7000
ganyong|Ganyong|P|banana|1.3|.55|.|4c8c48|ball|d84030|.07|.|5000
garut|Umbi Garut|P|rhizome|.8|.45|ln|7ab850|.|e8e0c8|.|.|5000
kentangmerah|Kentang Merah|P|bush|.55|.45|cp|3c7440|ball|a84048|.11|.|7000
sagu|Sagu|P|palm|3.0|1.1|cp|4c8a44|grape|8a6a38|.09|sago|24000
sukun|Sukun|P|tree|2.9|.85|pm|2a7430|knob|a0bc48|.2|round|22000
kopiarabika|Kopi Arabika|K|shrub|1.3|.6|wv|1c5a28|cherry|c02020|.055|.|20000
kopirobusta|Kopi Robusta|K|shrub|1.7|.7|wv|2c6c2c|cherry|8a1818|.06|.|18000
kopiliberika|Kopi Liberika|K|tree|2.2|.65|wv|185024|oval|d86818|.08|column|24000
kakao|Kakao|K|tree|2.0|.75|ln|3a742c|oval|c85a18|.2|open|25000
teh|Teh|K|bush|.7|.55|sr|2f7c2c|-|.|.|hedge|12000
kelapa|Kelapa|K|palm|3.6|1.2|cp|5a9a38|ball|7a9a28|.19|coco|30000
kelapagading|Kelapa Gading|K|palm|2.5|1.0|cp|8aaa30|ball|f0b41c|.17|coco|34000
sawit|Kelapa Sawit|K|palm|2.7|1.25|cp|2c6a28|grape|c84818|.1|sawit|40000
pinang|Pinang|K|palm|3.3|.75|cp|4c9c3c|oval|e87c1c|.08|pinang|15000
aren|Aren|K|palm|3.1|1.3|cp|1f5a2c|grape|3a5a28|.09|sago|28000
karet|Karet|K|tree|3.3|.65|cp|427c30|ball|8a7a50|.09|column|35000
cengkeh|Cengkeh|K|tree|2.5|.55|ln|2a6830|berry|d85a40|.06|cone|40000
pala|Pala|K|tree|2.3|.65|ov|1a4c26|ball|d8b450|.11|cone|36000
kayumanis|Kayu Manis|K|tree|2.4|.65|ln|8a4a2c|-|.|.|cone|30000
lada|Lada|K|vine|1.8|.35|ht|245c28|grape|3a5a20|.045|.|22000
vanili|Vanili|K|vine|1.7|.3|ov|6aac44|pod|3a2a18|.24|.|45000
tembakau|Tembakau|K|papaya|1.4|.55|ov|8aac3c|-|.|.|tobacco|10000
kapas|Kapas|K|shrub|1.1|.5|pm|4a7c38|cotton|f8f6f0|.1|.|9000
tebu|Tebu|K|grass|2.2|.45|gr|6aa838|-|7a3a6a|.|sugar|6000
nilam|Nilam|K|bush|.65|.5|sr|4a7044|-|.|.|.|12000
jarak|Jarak Pagar|K|shrub|1.5|.6|pm|5c9848|ball|b0a838|.08|.|7000
kemiri|Kemiri|K|tree|3.0|.85|pm|7c9c74|ball|6a7a44|.1|round|20000
jambumete|Jambu Mete|K|tree|2.1|1.0|rd|4c7c2c|pear|e85828|.13|umbrella|26000
kapuk|Kapuk Randu|K|tree|3.5|.95|pm|4c8c40|oval|b09868|.12|layer|18000
jahe|Jahe|O|rhizome|.8|.4|ln|4c9434|.|d8b878|.|.|6000
jahemerah|Jahe Merah|O|rhizome|.7|.35|ln|2c6c30|.|a84848|.|red|8000
kunyit|Kunyit|O|rhizome|.85|.5|ov|6ab040|.|e88a10|.|white|6000
temulawak|Temulawak|O|rhizome|1.2|.55|ov|3c843c|.|d8a020|.|pink|8000
kencur|Kencur|O|rosette|.15|.4|rd|3c8030|-|.|.|whiteflower|7000
lengkuas|Lengkuas|O|rhizome|1.6|.55|ln|2a7428|.|c87860|.|tall|6000
serai|Serai|O|grass|1.1|.55|gr|8ab868|-|.|.|lemon|3000
lidahbuaya|Lidah Buaya|O|succ|.75|.45|.|5a9a70|-|.|.|aloe|8000
mint|Daun Mint|O|bush|.35|.45|sr|48b058|-|.|.|.|4000
rosemary|Rosemary|O|bush|.7|.4|nd|5a8468|-|.|.|.|14000
lavender|Lavender|O|flower|.75|.45|nd|7a9a78|-|8a5ac8|.05|spike|15000
thyme|Thyme|O|ground|.25|.45|sm|6a8a54|-|.|.|flower|12000
oregano|Oregano|O|bush|.3|.45|rd|78983c|-|.|.|.|11000
basil|Basil Italia|O|bush|.5|.4|wv|38a42c|-|.|.|.|9000
sambiloto|Sambiloto|O|bush|.65|.35|ln|2e8448|-|.|.|flower|6000
pegagan|Pegagan|O|ground|.2|.5|rd|58b040|-|.|.|.|4000
sirih|Sirih|O|vine|1.5|.4|ht|3a9c34|-|.|.|.|5000
sirihmerah|Sirih Merah|O|vine|1.35|.4|ht|7a2c4a|-|.|.|.|12000
kumiskucing|Kumis Kucing|O|flower|.8|.4|sr|3c7c34|-|f4f0fa|.07|whisker|5000
brotowali|Brotowali|O|vine|1.8|.35|ht|74a44c|berry|d85830|.035|.|6000
mahkotadewa|Mahkota Dewa|O|shrub|1.4|.5|ln|2c7430|ball|d0141c|.11|.|11000
mengkudu|Mengkudu|O|tree|1.8|.6|ov|2a8438|knob|d8dcb0|.11|open|7000
salam|Salam|O|tree|2.6|.65|ov|307030|berry|5a2840|.035|round|8000
pandan|Pandan Wangi|O|rosette|.8|.55|gr|58a42c|-|.|.|spiral|4000
ginseng|Ginseng Jawa|O|bush|.55|.35|ov|8ab438|berry|d82828|.035|.|20000
daunsendok|Daun Sendok|O|rosette|.2|.35|ov|6c9c34|-|.|.|spikelet|3000
kecombrang|Kecombrang|O|rhizome|2.0|.7|ln|1c6434|.|e8305a|.|torch|10000
adas|Adas|O|flower|1.3|.45|nd|7cac74|-|e8d830|.1|umbel|7000
ketumbar|Ketumbar|O|flower|.65|.35|cp|68b048|-|f0f0f0|.07|umbel|4000
mawar|Mawar Merah|H|flower|.8|.45|sr|2a6a2c|-|c8102c|.11|rose|12000
mawarpink|Mawar Pink|H|flower|.65|.4|sr|3a7c34|-|f07ca8|.1|rose|12000
mawarputih|Mawar Putih|H|flower|1.0|.5|sr|24602c|-|f4f2e8|.09|rose|13000
melati|Melati|H|shrub|.8|.55|ov|2c7c34|flower|fdfcf4|.055|.|9000
melatigambir|Melati Gambir|H|vine|1.3|.5|cp|448c3c|flower|f8f0f4|.05|.|9000
kenanga|Kenanga|H|tree|2.5|.6|ln|54942c|flower|d8d038|.11|weep|16000
kamboja|Kamboja|H|succ|1.7|.7|ln|3c8434|-|fff4c8|.1|plumeria|18000
adenium|Adenium|H|succ|.9|.5|ov|3a7c38|-|e8285c|.1|adenium|25000
tulipmerah|Tulip Merah|H|flower|.55|.35|ln|5a9c58|-|d81828|.11|tulip|14000
tulipkuning|Tulip Kuning|H|flower|.6|.35|ln|68a860|-|f8cc10|.11|tulip|14000
tulipungu|Tulip Ungu|H|flower|.5|.35|ln|4a8c60|-|7a28a0|.11|tulip|15000
mataharibesar|Bunga Matahari|H|flower|1.7|.55|ht|4c8c30|-|f8c010|.24|sun|8000
mataharimini|Matahari Mini|H|flower|.7|.4|ht|5c9c38|-|f89c10|.11|sun|7000
anggrekbulan|Anggrek Bulan|H|flower|.7|.4|ov|2c6c34|-|f8f4fc|.09|orchid|45000
anggrekungu|Anggrek Dendrobium|H|flower|.85|.35|ln|3c7c3c|-|a030a8|.07|orchid|38000
anggrekhitam|Anggrek Hitam|H|flower|.55|.35|gr|4c8c30|-|b8d840|.085|orchid|60000
krisan|Krisan|H|flower|.6|.45|sr|38743c|-|e8b820|.1|pom|9000
aster|Aster|H|flower|.55|.45|ln|4a8444|-|9868d8|.08|daisy|7000
gerbera|Gerbera|H|flower|.5|.4|wv|3c8434|-|f05a28|.13|daisy|10000
daisy|Daisy|H|flower|.35|.4|ov|58943c|-|fcfcfc|.08|daisy|6000
lili|Lili Putih|H|flower|.95|.35|ln|388038|-|fcf8ec|.13|lily|16000
lilioranye|Lili Oranye|H|flower|.75|.35|gr|48903c|-|f07010|.12|lily|15000
sepatu|Kembang Sepatu|H|shrub|1.3|.6|sr|20682c|flower|e01c34|.13|.|7000
bougenville|Bougenville|H|shrub|1.4|.75|ov|44843c|bract|d81c8c|.09|.|10000
asoka|Asoka|H|shrub|.9|.55|ln|1c5c30|cluster|f04818|.05|.|8000
hortensia|Hortensia|H|flower|.7|.55|sr|2c7438|-|5c88e8|.17|ball|22000
lavenderputih|Celosia Jengger|H|flower|.65|.35|ln|6c9c34|-|d8104c|.07|spike|6000
marigold|Marigold|H|flower|.45|.4|cp|3c7c28|-|f88408|.09|pom|4000
teratai|Teratai|H|aquatic|.3|.65|rd|2c7c44|-|f478a8|.14|lotus|18000
lotus|Seroja|H|aquatic|1.0|.65|rd|5c9c68|-|fcd8e4|.16|lotus|22000
euphorbia|Euphorbia|H|cactus|.7|.4|ov|3c8434|-|e82850|.04|thorn|14000
kana|Bunga Kana|H|banana|1.2|.5|.|6c3c3c|flower|f43c10|.12|.|7000
cendrawasih|Bunga Cenderawasih|H|flower|1.1|.55|ln|3c6c54|-|f88c10|.14|bird|40000
anthurium|Anthurium|H|large|.6|.45|ht|14542c|spathe|d81420|.14|.|35000
gelombangcinta|Gelombang Cinta|H|rosette|.75|.7|wv|2c8c30|-|.|.|.|40000
monstera|Monstera Deliciosa|H|large|1.3|.75|sp|1c6438|-|.|.|.|45000
monsteraadansonii|Monstera Adansonii|H|vine|1.4|.45|sp|4c9c34|-|.|.|.|30000
aglaonema|Aglaonema Merah|H|large|.55|.45|ov|c83c54|-|.|.|.|35000
caladium|Keladi Hias|H|large|.65|.5|ar|e05c84|-|.|.|.|25000
alokasia|Alokasia Amazon|H|large|1.0|.55|ar|0c3c2c|-|.|.|.|38000
sirihgading|Sirih Gading|H|vine|1.2|.4|ht|a8c838|-|.|.|.|10000
lidahmertua|Lidah Mertua|H|succ|.95|.35|.|4c7c44|-|c8c84c|.|sans|12000
puring|Puring|H|shrub|1.0|.5|ln|d88c1c|-|.|.|multi|9000
pakis|Pakis Boston|H|fern|.6|.65|.|5cac3c|-|.|.|.|12000
suplir|Suplir|H|fern|.4|.45|.|84c454|-|.|.|maiden|14000
tandukrusa|Paku Tanduk Rusa|H|fern|.6|.6|.|7ca478|-|.|.|stag|28000
bonsaiberingin|Bonsai Beringin|H|bonsai|.8|.6|sm|2c6c2c|-|.|.|round|90000
bonsaicemara|Bonsai Cemara|H|bonsai|.9|.55|nd|2c5c3c|-|.|.|pine|110000
bonsaisakura|Bonsai Sakura|H|bonsai|.85|.6|sm|f4a0c0|-|.|.|bloom|130000
bonsaiserut|Bonsai Serut|H|bonsai|.65|.65|ov|68a434|-|.|.|cascade|75000
kaktustiang|Kaktus Tiang|H|cactus|1.3|.3|.|3c7c48|-|f4f0e0|.07|column|20000
kaktustong|Kaktus Tong Emas|H|cactus|.4|.45|.|6c8c34|-|f4d020|.05|barrel|24000
kaktussentul|Kaktus Sentul|H|cactus|.85|.5|.|5c9c44|-|f08818|.06|pad|12000
kaktuscabang|Kaktus Saguaro|H|cactus|1.6|.6|.|54845c|-|f8f8f0|.07|branch|45000
kaktusmini|Kaktus Mini Merah|H|cactus|.4|.25|.|388440|-|e0182c|.11|graft|15000
kaktuskepiting|Kaktus Natal|H|cactus|.45|.5|.|449c3c|-|f0288c|.07|xmas|14000
echeveria|Echeveria|H|succ|.2|.4|.|8cb4ac|-|f09078|.|rosette|13000
haworthia|Haworthia Zebra|H|succ|.25|.3|.|2c5c34|-|.|.|zebra|16000
giok|Pohon Giok|H|succ|.6|.45|rd|449c54|-|.|.|jade|17000
ekorkeledai|Ekor Keledai|H|succ|.55|.45|.|9cc4a4|-|.|.|tail|18000
sempervivum|Sempervivum|H|succ|.15|.45|.|7c4c54|-|.|.|hens|12000
bambukuning|Bambu Kuning|T|bamboo|2.8|.55|ln|7cac34|-|d8b828|.|.|12000
bambuapus|Bambu Apus|T|bamboo|3.2|.65|ln|4c8c34|-|6c9c48|.|.|9000
bambuhitam|Bambu Hitam|T|bamboo|2.9|.55|ln|3c7c3c|-|2c2430|.|.|20000
bamburejeki|Bambu Rejeki|T|bamboo|1.1|.3|ln|54a43c|-|78a848|.|lucky|10000
pinus|Pinus|T|conifer|3.2|.8|nd|2c5c34|-|.|.|pine|18000
cemara|Cemara Lilin|T|conifer|2.9|.4|nd|245430|-|.|.|cypress|16000
cemaranorfolk|Cemara Norfolk|T|conifer|2.8|.75|nd|3c7c40|-|.|.|araucaria|25000
cemaraudang|Cemara Udang|T|conifer|2.0|.85|nd|6c8c64|-|.|.|casuarina|15000
damar|Damar|T|tree|3.5|.6|ln|1c4c30|cherry|6c7c48|.07|cone|22000
palemraja|Palem Raja|T|palm|3.4|.95|cp|3c7c30|-|.|.|royal|32000
palemmerah|Palem Merah|T|palm|2.4|.6|cp|4c8c34|-|c81c18|.|pinang|36000
palemkipas|Palem Kipas|T|palm|2.0|1.0|fn|5c9c48|-|.|.|fan|28000
palembotol|Palem Botol|T|palm|1.8|.75|cp|548c40|-|.|.|bottle|30000
sikas|Sikas|T|palm|1.0|.85|cp|1c4c24|-|.|.|cycad|45000
ketapang|Ketapang Kencana|T|tree|2.8|1.0|sm|6cac3c|-|.|.|layer|24000
trembesi|Trembesi|T|tree|3.0|1.3|cp|3c7434|pod|3a2414|.18|umbrella|20000
beringin|Beringin|T|tree|3.0|1.15|ov|1c4c20|berry|a83820|.035|banyan|30000
flamboyan|Flamboyan|T|tree|2.8|1.15|cp|5c9c38|cluster|f0380c|.1|umbrella|28000
tabebuya|Tabebuya Kuning|T|tree|2.7|.8|ov|d8b818|cluster|fcd818|.09|round|32000
sakura|Sakura|T|tree|2.4|.9|sm|f8b0cc|cluster|f880b0|.07|open|80000
angsana|Angsana|T|tree|3.0|.95|cp|549438|flower|f4c410|.04|weep|16000
mahoni|Mahoni|T|tree|3.4|.75|cp|24582c|oval|7c5430|.11|round|30000
sengon|Sengon|T|tree|3.6|.85|cp|78ac4c|pod|9c7c40|.14|umbrella|14000
cendana|Cendana|T|tree|2.2|.55|ln|6c945c|berry|3c1828|.04|open|150000
ulin|Ulin|T|tree|3.3|.6|ov|38502c|oval|6c5438|.12|column|120000
meranti|Meranti|T|tree|3.7|.7|ov|44743c|-|.|.|emergent|70000
waru|Waru|T|tree|2.3|.9|ht|448c38|flower|f4cc20|.11|round|10000
kiara|Kiara Payung|T|tree|2.0|.85|ov|2c642c|-|.|.|dome|22000
pucukmerah|Pucuk Merah|T|shrub|1.6|.4|ln|c8301c|-|.|.|cone|14000
willow|Willow|T|tree|2.7|1.0|ln|9cc454|-|.|.|willow|35000
ginkgo|Ginkgo|T|tree|2.8|.65|fn|e0c828|-|.|.|cone|90000
maple|Maple|T|tree|2.4|.85|pm|c8401c|-|.|.|round|85000
`.trim().split('\n');
const TAU=Math.PI*2,hex=s=>'#'+s;
const S_={};
for(const l of DATA){const [id,name,cat,form,H,W,lf,lc,fr,fc,fs,vr,price]=l.split('|');
 S_[id]={id,name,cat,form,H:+H,W:+W,lf,lc:lc==='.'?'#3f8a2e':hex(lc),fr,fc:/^[0-9a-f]{6}$/i.test(fc)?hex(fc):null,fs:+fs||.1,vr:vr==='.'?'':vr,price:+price}}

/* ---------- pembangun geometri (satu mesh vertex-color per tanaman+tahap) ---------- */
let PRIM=null;
function prims(){if(PRIM)return PRIM;const ni=g=>g.index?g.toNonIndexed():g;
 const tri=(pts)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));g.computeVertexNormals();return g};
 // daun: pangkal di (0,0,0), ujung di z=1, lebar ±.5
 const poly=(edge,droop=.06,fold=.08)=>{const t=[],mid=z=>[0,-droop*z*z,z];
  for(let i=0;i<edge.length-1;i++){const[z0,w0]=edge[i],[z1,w1]=edge[i+1],a=mid(z0),b=mid(z1);
   for(const s of[-1,1]){const p=[s*w0,a[1]+fold*Math.abs(w0),z0],q=[s*w1,b[1]+fold*Math.abs(w1),z1];t.push(a,p,b,p,q,b)}}return tri(t)};
 const fan=(angs,len,w)=>{const t=[];angs.forEach((a,i)=>{const L=len[i],s=Math.sin(a),c=Math.cos(a),m=[s*L*.55,.04,c*L*.55],tip=[s*L,-.02,c*L],l=[m[0]-c*w,m[1],m[2]+s*w],r=[m[0]+c*w,m[1],m[2]-s*w];t.push([0,0,0],l,m,[0,0,0],m,r,l,tip,m,m,tip,r)});return tri(t)};
 const leaf={
  ov:poly([[0,0],[.18,.3],[.45,.42],[.75,.28],[1,0]]),
  ln:poly([[0,0],[.2,.15],[.5,.19],[.8,.12],[1,0]],.12),
  ht:poly([[0,0],[.02,.36],[.25,.5],[.55,.38],[.8,.17],[1,0]]),
  rd:poly([[0,0],[.15,.4],[.45,.52],[.78,.42],[.95,.2],[1,0]],.03),
  nd:poly([[0,0],[.3,.045],[.7,.035],[1,0]],.1,0),
  sr:poly([[0,0],[.14,.28],[.22,.2],[.34,.4],[.44,.28],[.56,.38],[.66,.22],[.78,.26],[.86,.12],[1,0]]),
  sm:poly([[0,0],[.25,.3],[.6,.34],[1,0]]),
  wv:poly([[0,0],[.15,.34],[.3,.28],[.45,.46],[.6,.34],[.75,.42],[.9,.22],[1,0]],.1,.14),
  gr:poly([[0,.05],[.3,.07],[.7,.045],[1,0]],.38,.2),
  ar:poly([[-.22,0],[-.16,.3],[.1,.42],[.45,.34],[.75,.18],[1,0]],.16),
  pm:fan([-1.9,-.95,0,.95,1.9],[.5,.8,1,.8,.5],.16),
  fn:fan([-1.3,-.95,-.62,-.3,0,.3,.62,.95,1.3],[.75,.85,.92,.98,1,.98,.92,.85,.75],.085),
  sp:poly([[0,0],[.04,.38],[.2,.52],[.28,.14],[.32,.55],[.48,.53],[.54,.13],[.58,.5],[.74,.38],[.78,.1],[.83,.3],[1,0]],.14,.05)};
 // daun majemuk
 {const P=[],base=leaf.ln.attributes.position.array,o=new THREE.Object3D(),v=new THREE.Vector3();
  const addL=(z,side,len,yaw)=>{o.position.set(0,-.1*z*z,z);o.rotation.set(0,side*yaw,0);o.scale.set(len,len,len);o.updateMatrix();for(let i=0;i<base.length;i+=3){v.set(base[i],base[i+1],base[i+2]).applyMatrix4(o.matrix);P.push([v.x,v.y,v.z])}};
  for(let i=1;i<=5;i++){addL(i*.16,1,.34-i*.015,1.15);addL(i*.16,-1,.34-i*.015,1.15)}addL(.82,0,.26,0);
  P.push([-.012,0,0],[.012,0,0],[0,-.08,.85]);leaf.cp=tri(P)}
 const lathe=(pts,n=9)=>ni(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n));
 PRIM={leaf,cy:ni(new THREE.CylinderGeometry(.38,.5,1,6)),sp:ni(new THREE.SphereGeometry(.5,8,6)),cn:ni(new THREE.ConeGeometry(.5,1,7)),ic:ni(new THREE.IcosahedronGeometry(.5,1)),
  pear:lathe([[0,-.5],[.34,-.42],[.48,-.2],[.36,.08],[.2,.3],[.14,.46],[0,.5]]),
  bell:lathe([[0,-.38],[.3,-.5],[.5,-.4],[.42,-.05],[.26,.3],[.12,.48],[0,.5]]),
  cup:lathe([[0,-.3],[.22,-.26],[.42,0],[.5,.3],[.46,.5],[.38,.3],[.18,.02],[0,-.08]],10),
  trum:lathe([[0,-.5],[.08,-.45],[.12,0],[.3,.3],[.5,.45]],8),
  cres:(()=>{const g=new THREE.TorusGeometry(.42,.13,5,8,Math.PI*.75);g.rotateZ(Math.PI*1.12);g.translate(0,.3,0);return ni(g)})(),
  star:(()=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.22:.5;i?sh.lineTo(Math.sin(a)*r,Math.cos(a)*r):sh.moveTo(Math.sin(a)*r,Math.cos(a)*r)}const g=new THREE.ExtrudeGeometry(sh,{depth:.9,bevelEnabled:false});g.translate(0,0,-.45);g.rotateX(Math.PI/2);return ni(g)})()};
 return PRIM}

function build(id,stage){const d=S_[id],p=prims(),P=[],N=[],C=[],o=new THREE.Object3D(),v=new THREE.Vector3(),nm=new THREE.Matrix3(),cl=new THREE.Color(),UP=new THREE.Vector3(0,1,0);
 let seed=7;for(const ch of id)seed=(seed*31+ch.charCodeAt(0))%2147483646;seed=seed||1;
 const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R();
 const emit=(geo,col,k)=>{if(geo.index)geo=geo.toNonIndexed();nm.getNormalMatrix(o.matrix);cl.set(col);const s=k||(.88+R()*.22),a=geo.attributes.position,n=geo.attributes.normal;
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrix);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(cl.r*s,cl.g*s,cl.b*s)}};
 const put=(geo,col,x,y,z,sx,sy,sz,rx,ry,rz)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx||0,ry||0,rz||0,'YXZ');o.updateMatrix();emit(geo,col)};
 const rod=(col,x0,y0,z0,x1,y1,z1,t)=>{const dv=new THREE.Vector3(x1-x0,y1-y0,z1-z0),L=dv.length()||.001;o.quaternion.setFromUnitVectors(UP,dv.divideScalar(L));o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.scale.set(t,L,t);o.updateMatrix();emit(p.cy,col)};
 const ball=(col,x,y,z,w,h,dp)=>put(p.sp,col,x,y,z,w,h||w,dp||w);
 const cone=(col,x,y,z,w,h,rx,ry,rz)=>put(p.cn,col,x,y,z,w,h,w,rx,ry,rz);
 // daun: pangkal, arah (yaw), sudut naik, panjang, lebar relatif
 const leaf=(t,col,x,y,z,yaw,up,len,w=1)=>put(p.leaf[t]||p.leaf.ov,col,x,y,z,len*w,len,len,-up,yaw);
 const young=stage<2,fruiting=stage===3,k=stage===1?.5:1,H=d.H*(stage===1?.55:1),W=d.W*(stage===1?.6:1),lc=d.lc,fc=d.fc||'#c8302a',fs=d.fs,V=d.vr,form=d.form,lt=d.lf;
 const cnt=n=>Math.max(2,Math.round(n*(stage===1?.45:1)));
 const dk=new THREE.Color(lc).multiplyScalar(.72).getStyle();

 /* satu buah / bunga sesuai jenis */
 const fruit=(x,y,z,s=fs,a=R()*TAU)=>{switch(d.fr){
  case'ball':ball(fc,x,y,z,s);put(p.cy,'#5a4a22',x,y+s*.52,z,s*.1,s*.22,s*.1);break;
  case'oval':put(p.sp,fc,x,y,z,s*.75,s*1.25,s*.68,0,a,.25);rod('#5a5a22',x,y+s*.55,z,x,y+s*.9,z,s*.09);break;
  case'pear':put(p.pear,fc,x,y,z,s,s*1.35,s,0,a);rod('#5a4a22',x,y+s*.62,z,x+s*.12,y+s*.95,z,s*.08);break;
  case'bell':put(p.bell,fc,x,y,z,s,s*1.2,s,0,a);ball('#4f7a2c',x,y+s*.6,z,s*.38,s*.14,s*.38);break;
  case'long':put(p.sp,fc,x,y-s*.2,z,s*.34,s*1.7,s*.34,.12,a);ball('#5a7a2a',x,y+s*.65,z,s*.18);break;
  case'chili':cone(fc,x,y,z,s*.55,s*2.4,Math.PI+.2,a);ball('#3f7a2a',x,y+s*1.2,z,s*.45,s*.3,s*.45);break;
  case'spiky':case'hairy':case'knob':{ball(fc,x,y,z,s,s*(d.fr==='spiky'?1.25:1.05),s);const n=d.fr==='hairy'?22:18;
   for(let i=0;i<n;i++){const yy=1-2*(i+.5)/n,rd=Math.sqrt(1-yy*yy),an=i*2.4,nx=Math.cos(an)*rd,nz=Math.sin(an)*rd,q=s*.5;
    if(d.fr==='knob')ball(fc,x+nx*q,y+yy*q,z+nz*q,s*.24);
    else rod(d.fr==='hairy'?(i%3?'#e8463a':'#9ab83a'):fc,x+nx*q*.9,y+yy*q,z+nz*q*.9,x+nx*q*1.55,y+yy*q*1.5,z+nz*q*1.55,s*(d.fr==='hairy'?.045:.16))}break}
  case'grape':for(let i=0;i<13;i++){const t=i/13,r=s*1.5*(1-t*.75);ball(fc,x+Math.sin(i*2.4)*r*.8,y-t*s*4,z+Math.cos(i*2.4)*r*.8,s)}rod('#6a5a2a',x,y+s,z,x,y-s,z,s*.18);break;
  case'berry':for(let i=0;i<5;i++)ball(fc,x+rr(-s,s),y+rr(-s,s),z+rr(-s,s),s);break;
  case'cherry':for(let i=0;i<4;i++){const fx=x+rr(-s,s)*1.4,fz=z+rr(-s,s)*1.4;rod('#5a6a2a',x,y+s*1.6,z,fx,y,fz,s*.08);ball(fc,fx,y,fz,s)}break;
  case'star':put(p.star,fc,x,y,z,s,s*1.3,s,0,a);break;
  case'stripe':ball(fc,x,y,z,s*1.25,s,s);for(let i=0;i<6;i++)put(new THREE.TorusGeometry(.5,.025,4,14,Math.PI*2),'#123a14',x,y,z,s*1.25,s,s,i*.52,0,0);break;
  case'netted':ball(fc,x,y,z,s);for(let i=0;i<4;i++){put(new THREE.TorusGeometry(.5,.012,3,14),'#f0f0d8',x,y,z,s,s,s,0,i*.8,0);put(new THREE.TorusGeometry(.5,.012,3,14),'#f0f0d8',x,y,z,s,s,s,1.2,i*.8,0)}rod('#6a7a3a',x,y+s*.45,z,x,y+s*.75,z,s*.07);break;
  case'rib':for(let i=0;i<7;i++){const an=i*TAU/7;ball(fc,x+Math.sin(an)*s*.22,y,z+Math.cos(an)*s*.22,s*.62,s*.72,s*.62)}rod('#5a6a2a',x,y+s*.25,z,x+s*.08,y+s*.6,z,s*.12);break;
  case'pod':for(let i=-1;i<=1;i+=2){put(p.sp,fc,x+i*s*.1,y-s*.4,z,s*.14,s,s*.09,0,a,i*.18);for(let j=0;j<3;j++)ball(fc,x+i*s*(.1+.06*j),y-s*(.15+j*.27),z,s*.17)}break;
  case'flower':for(let i=0;i<5;i++)leaf('rd',fc,x,y,z,i*TAU/5,.35,s);ball('#f0d040',x,y+s*.25,z,s*.3);break;
  case'bract':for(let j=0;j<3;j++){const fx=x+rr(-.08,.08),fz=z+rr(-.08,.08),fy=y+rr(-.06,.06);for(let i=0;i<3;i++)leaf('ht',fc,fx,fy,fz,i*TAU/3+a,.4,s)}break;
  case'cluster':for(let i=0;i<9;i++){const fx=x+rr(-.11,.11),fy=y+rr(-.04,.07),fz=z+rr(-.11,.11);for(let j=0;j<4;j++)leaf('sm',fc,fx,fy,fz,j*TAU/4,.25,s)}break;
  case'cotton':cone('#6a4a2a',x,y-s*.3,z,s,s*.7,Math.PI);for(let i=0;i<4;i++)ball(fc,x+Math.sin(i*1.57)*s*.3,y,z+Math.cos(i*1.57)*s*.3,s*.75);break;
  case'spathe':put(p.leaf.ht,fc,x,y,z,s*1.6,s*1.6,s*1.6,-.7,a);rod('#f0d060',x,y,z,x+Math.sin(a)*s*.4,y+s,z+Math.cos(a)*s*.4,s*.16);break;
 }};
 /* kanopi: gumpalan inti + daun + buah di permukaan */
 const canopy=(clumps,nl,len)=>{for(const[x,y,z,r,ry]of clumps){const h=ry||r*.75;put(p.ic,dk,x,y,z,r*1.25,h*1.25,r*1.25,0,R()*3);
   for(let i=0;i<nl;i++){const yy=R()*2-.9,an=i*2.4+R(),q=Math.sqrt(Math.max(.1,1-yy*yy*.6));leaf(lt,lc,x+Math.sin(an)*r*q*.82,y+yy*h*.85,z+Math.cos(an)*r*q*.82,an,rr(-.55,.15),len*rr(.85,1.15))}}
  if(fruiting&&d.fc)for(let i=0;i<13;i++){const c=clumps[i%clumps.length],an=i*2.4+R(),h=c[4]||c[3]*.75,yy=rr(-.85,.1),q=c[3]*Math.sqrt(1-yy*yy*.5)*1.04;fruit(c[0]+Math.sin(an)*q,c[1]+yy*h,c[2]+Math.cos(an)*q)}};

 if(stage===0){ // bibit
  const c=form==='cactus'||form==='succ'?lc:'#5aa838';
  if(form==='cactus')ball(c,0,.08,0,.14,.17,.14);
  else if(form==='palm'){ball('#8a6a3a',0,.07,0,.2,.16,.2);for(let i=0;i<3;i++)leaf('ln',lc,0,.12,0,i*2.1,1.1,.3)}
  else if(form==='mushroom'){ball('#d8c8a8',0,.03,0,.3,.07,.3);for(let i=0;i<4;i++)ball(lc,rr(-.1,.1),.08,rr(-.1,.1),.05)}
  else{rod('#6a9a3a',0,0,0,0,.14,0,.025);const t=['gr','nd','pm','cp','sp'].includes(lt)?lt:lt==='.'?'ln':lt;leaf(t,c,0,.14,0,0,.45,.14);leaf(t,c,0,.13,0,Math.PI,.45,.14)}
 }
 else if(form==='tree'){
  const bark=V==='willow'?'#7a6a4a':d.cat==='K'?'#6a5a48':['#6a4a2c','#7a5a38','#5a4030','#8c7458'][seed%4];
  const trunkH=H*({cone:.3,column:.28,dome:.42,umbrella:.68,emergent:.75,layer:.55,banyan:.45}[V]||.45),tt=.1+d.H*.04*k;
  rod(bark,0,0,0,0,trunkH,0,tt);for(let i=0;i<4;i++){const a=i*1.57+.4;rod(bark,0,.14,0,Math.sin(a)*tt*1.3,0,Math.cos(a)*tt*1.3,tt*.45)}
  let cl_=[];const top=H-trunkH;
  if(V==='cone'){for(let i=0;i<4;i++)cl_.push([0,trunkH+top*i/4+.1,0,W*(1-i*.2),top*.17])}
  else if(V==='column')for(let i=0;i<4;i++)cl_.push([rr(-.1,.1),trunkH+top*i/4+.15,rr(-.1,.1),W*.65,top*.18]);
  else if(V==='umbrella'){for(let i=0;i<6;i++){const a=i*1.05;cl_.push([Math.sin(a)*W*.62,H-.15+rr(-.08,.08),Math.cos(a)*W*.62,W*.5,.2])}cl_.push([0,H,0,W*.6,.24])}
  else if(V==='layer'){for(let j=0;j<3;j++){const y=trunkH+top*j/2.6,q=W*(1-j*.22);for(let i=0;i<4;i++){const a=i*1.57+j*.8;cl_.push([Math.sin(a)*q*.55,y,Math.cos(a)*q*.55,q*.48,.16])}}rod(bark,0,trunkH,0,0,H,0,tt*.5)}
  else if(V==='open'){for(let i=0;i<5;i++){const a=i*1.26+R();cl_.push([Math.sin(a)*W*.65,trunkH+rr(.2,1)*top,Math.cos(a)*W*.65,W*.4])}}
  else if(V==='emergent'){cl_=[[0,H,0,W*.8],[W*.5,H-.35,0,W*.45],[-W*.45,H-.45,.2,W*.45]]}
  else{const dome=V==='dome';cl_=[[0,trunkH+top*(dome?.5:.62),0,W*.82,top*(dome?.42:.45)]];for(let i=0;i<4;i++){const a=i*1.57+R();cl_.push([Math.sin(a)*W*.52,trunkH+top*rr(.25,.5),Math.cos(a)*W*.52,W*.5])}}
  for(const c of cl_)rod(bark,0,trunkH*.9,0,c[0]*.85,c[1],c[2]*.85,tt*.38);
  if(V==='banyan')for(let i=0;i<11;i++){const a=i*2.4,r=W*rr(.25,.85);rod('#8a7a5a',Math.sin(a)*r,0,Math.cos(a)*r,Math.sin(a)*r*.9,H*rr(.55,.7),Math.cos(a)*r*.9,.025)}
  const sz={cp:.42,ln:.3,pm:.34,sm:.15,fn:.24,rd:.26,ht:.28}[lt]||.25;
  canopy(cl_,cnt(Math.round(110/cl_.length)),sz);
  if(V==='willow'&&!young)for(let i=0;i<30;i++){const a=i*2.4,r=W*rr(.55,1.05),y=H-rr(.15,.45),x=Math.sin(a)*r,z=Math.cos(a)*r,L=rr(.6,1.4);rod('#8aac4a',x,y,z,x*1.05,y-L,z*1.05,.012);for(let j=1;j<6;j++)leaf('ln',lc,x,y-L*j/6,z,a+j*2,-1.1,.18)}
  if(V==='weep'&&!young)for(let i=0;i<16;i++){const a=i*2.4,r=W*rr(.6,1),x=Math.sin(a)*r,z=Math.cos(a)*r;for(let j=0;j<4;j++)leaf(lt,lc,x,H*.7-j*.14,z,a,-1.2,sz)}
 }
 else if(form==='palm'){
  const fan=V==='fan',short=V==='rattan'||V==='cycad',th=short?.25:V==='bottle'?H*.55:H*.72,tc=V==='royal'?'#b8b4a8':V==='rattan'?'#6a5a2a':'#8a7456';
  const lean=V==='coco'?.35:0,tx=lean,tw=({sawit:.42,sago:.36,pinang:.12,royal:.24,date:.3}[V]||.2)*(stage===1?.7:1);
  if(V==='bottle'){put(p.sp,'#9a9078',0,th*.4,0,.55*k+.1,th*.9,.55*k+.1);rod('#7ac048',0,th*.75,0,0,th,0,.18)}
  else if(V==='rattan'){for(let i=0;i<5;i++){const a=i*1.3;rod(tc,0,0,0,Math.sin(a)*.2,.45,Math.cos(a)*.2,.08)}}
  else{const n=10;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;rod(i%2?tc:'#76624a',tx*t0*t0,th*t0,0,tx*t1*t1,th*t1,0,tw*(1-t0*.25));if(V==='sawit'||V==='date')for(let j=0;j<4;j++){const a=j*1.57+i;cone('#5a4a32',tx*t0*t0+Math.sin(a)*tw*.5,th*t0+.05,Math.cos(a)*tw*.5,.09,.18,Math.cos(a)*.7,0,-Math.sin(a)*.7)}}}
  const n=cnt(fan?12:V==='sawit'?20:V==='cycad'?18:12),L=({coco:1.5,sawit:1.45,pinang:1.0,royal:1.35,date:1.3,sago:1.5,cycad:.85,rattan:1.0,bottle:1.0}[V]||1.2)*(stage===1?.65:1);
  for(let i=0;i<n;i++){const a=i*2.4,up=fan?rr(.1,1):V==='cycad'?rr(.3,.8):rr(-.15,1.05),y=th+.05;
   if(fan){const x=tx+Math.sin(a)*.4,z=Math.cos(a)*.4;rod('#7a8c3a',tx,y,0,x,y+up*.5,z,.04);leaf('fn',lc,x,y+up*.5,z,a,up*.6,.75*k+.1)}
   else{const x=tx+Math.sin(a)*L*.42,z=Math.cos(a)*L*.42,my=y+Math.sin(up)*L*.42;rod('#7a8c3a',tx,y,0,x,my,z,.035);leaf('cp',lc,tx,y,0,a,up,L*.55,1.25);leaf('cp',lc,x,my,z,a,up-.75,L*.62,1.15)}}
  if(V==='royal'||V==='pinang')rod(V==='royal'?'#5a9a3a':(d.fc&&d.id==='palemmerah'?'#c81c18':'#7aac3a'),tx,th-.15,0,tx,th+.4,0,tw*.85);
  if(fruiting&&d.fc){for(let i=0;i<(V==='coco'?7:4);i++){const a=i*2.4,x=tx+Math.sin(a)*.24,z=Math.cos(a)*.24,y=th-.12-(i%3)*.07;
    if(d.fr==='grape')for(let j=0;j<14;j++)ball(fc,x+rr(-.12,.12),y-j*(V==='sawit'?.012:.04),z+rr(-.12,.12),fs);else fruit(x,y,z)}}
  if(V==='cycad'&&fruiting)cone('#d8a040',0,th+.3,0,.24,.55);
 }
 else if(form==='banana'){
  const stem=V===''&&id==='ganyong'?'#5a6c3a':id==='kana'?'#4c7c3c':'#86a04a',n=id==='ganyong'||id==='kana'?3:1;
  for(let s=0;s<n;s++){const bx=s?Math.sin(s*2.3)*.28:0,bz=s?Math.cos(s*2.3)*.28:0,h=H*(s?.75:1)*.55;rod(stem,bx,0,bz,bx,h,bz,n>1?.07:.2*k+.04);
   const ln=cnt(9),L=H*(n>1?.4:.55);for(let i=0;i<ln;i++){const a=i*2.4+s,up=1.25-i*.16,y=h-(ln-i)*.015;rod(stem,bx,y,bz,bx+Math.sin(a)*.12,y+.2,bz+Math.cos(a)*.12,.035);leaf('ov',i%4===3?'#8a9a3a':lc,bx+Math.sin(a)*.12,y+.2,bz+Math.cos(a)*.12,a,up,L*.7,.72);if(i<3)leaf('ln',lc,bx,y+.15,bz,a+1,1.35,L*.5)}
   if(fruiting&&n>1)fruit(bx,h+L*.55,bz,.14)}
  if(fruiting&&n===1){const h=H*.55,x=.28;rod('#6a8a3a',0,h,0,x,h+.15,0,.06);rod('#6a8a3a',x,h+.15,0,x+.08,h-.55,0,.05);
   for(let t=0;t<4;t++)for(let i=0;i<8;i++){const a=i*TAU/8+t*.4,y=h+.02-t*.15;put(p.cres,fc,x+.04+Math.sin(a)*.1,y-.05,Math.cos(a)*.1,fs*1.1,fs*1.4,fs*1.5,0,a-1.57)}
   put(p.pear,'#7a2450',x+.09,h-.68,0,.16,.26,.16,Math.PI)}
 }
 else if(form==='papaya'){
  const kale=id==='kale',tob=V==='tobacco';rod(tob?'#8aac48':'#9a9a70',0,0,0,0,H*.75,0,(kale||tob?.06:.16)*k+.03);
  if(!kale&&!tob)for(let i=1;i<9;i++)put(p.cy,'#6a6a48',0,H*.075*i,0,.18*k,.02,.18*k);
  const n=cnt(tob?16:kale?20:12);for(let i=0;i<n;i++){const a=i*2.4,t=i/n;
   if(tob)leaf('ov',lc,0,.15+t*H*.72,0,a,.55-t*.2,.62-t*.3,.9);
   else if(kale)leaf('wv',lc,0,H*(.25+t*.5),0,a,.3+t*.6,.42);
   else{const y=H*(.62+t*.2),x=Math.sin(a)*(.45-t*.2)*k,z=Math.cos(a)*(.45-t*.2)*k;rod('#8aa850',0,y-.12,0,x,y+.08,z,.022);leaf('pm',lc,x,y+.08,z,a,.1+t*.3,.48*k+.08)}}
  if(tob&&!young)for(let i=0;i<7;i++)put(p.trum,'#f090b0',rr(-.1,.1),H*.82+rr(0,.12),rr(-.1,.1),.07,.12,.07);
  if(fruiting&&!kale&&!tob)for(let i=0;i<9;i++){const a=i*2.4;fruit(Math.sin(a)*.15,H*.62-(i%4)*.11,Math.cos(a)*.15,fs,a)}
 }
 else if(form==='pineapple'){
  const n=cnt(28);for(let i=0;i<n;i++){const a=i*2.4;leaf('gr',lc,0,.05,0,a,.35+(i/n)*.9,W*1.15*rr(.8,1.1),1.1)}
  if(fruiting){const y=H*.68,s=fs;rod('#6a8a3a',0,0,0,0,y,0,.07);put(p.sp,fc,0,y,0,s*1.3,s*1.9,s*1.3);
   for(let j=0;j<5;j++)for(let i=0;i<8;i++){const a=i*TAU/8+j*.39,yy=-.72+j*.36,r=s*.65*Math.sqrt(1-yy*yy*.8);cone('#a86a18',Math.sin(a)*r,y+yy*s*.85,Math.cos(a)*r,s*.22,s*.18,Math.cos(a)*1.4,0,-Math.sin(a)*1.4)}
   for(let i=0;i<10;i++)leaf('ln','#5a9a48',0,y+s*.85,0,i*2.4,.6+i*.07,s*1.5)}
 }
 else if(form==='bamboo'){
  const stem=d.fc||'#8aac48',lucky=V==='lucky',shoot=V==='shoot',n=cnt(lucky?5:shoot?4:9);
  for(let c=0;c<n;c++){const a=c*2.4,r=c?rr(.1,W*.6):0,x=Math.sin(a)*r,z=Math.cos(a)*r,h=H*rr(.65,1),bx=x*rr(1.05,1.4),bz=z*rr(1.05,1.4),seg=lucky?5:7,t=lucky?.055:.085*k+.02;
   for(let i=0;i<seg;i++){const q=i/seg,q2=(i+1)/seg,X=x+(bx-x)*q*q,Z=z+(bz-z)*q*q,X2=x+(bx-x)*q2*q2,Z2=z+(bz-z)*q2*q2;rod(stem,X,h*q,Z,X2,h*q2-.012,Z2,t);put(p.cy,'#4a5a2a',X2,h*q2,Z2,t*1.25,.018,t*1.25);
    if(!shoot&&i>(lucky?3:2))for(let j=0;j<4;j++)leaf('ln',lc,X2,h*q2,Z2,a+i*2+j*1.6,rr(-.3,.6),lucky?.2:.34)}}
  if(shoot||fruiting&&!lucky)for(let i=0;i<4;i++){const a=i*1.6+.8;for(let j=0;j<4;j++)cone(j%2?'#7a5a32':'#a8864a',Math.sin(a)*.35,.1+j*.09,Math.cos(a)*.35,.2-j*.04,.2)}
 }
 else if(form==='conifer'){
  const bark='#6a4a32';rod(bark,0,0,0,0,H*.92,0,.09+H*.025*k);
  if(V==='cypress'){for(let i=0;i<9;i++){const t=i/9,r=W*(.5+.7*Math.sin(t*2.6+.35))*(1-t*.45);put(p.ic,i%2?lc:dk,0,.35+t*H*.85,0,r,H*.2,r,0,i)}cone(lc,0,H,0,W*.35,H*.18)}
  else if(V==='araucaria'){for(let j=0;j<cnt(8);j++){const y=.45+j*H*.11,r=W*(1-j/10);for(let i=0;i<6;i++){const a=i*TAU/6+j*.5,x=Math.sin(a)*r,z=Math.cos(a)*r;rod(bark,0,y,0,x,y+.08,z,.025);for(let q=1;q<=4;q++){const t=q/4;leaf('cp',lc,x*t*.8,y+.08*t,z*t*.8,a,.35,.26)}}}}
  else if(V==='casuarina'){for(let i=0;i<cnt(160);i++){const t=R(),a=R()*TAU,r=W*(1-t*.6)*rr(.3,1);leaf('nd',i%3?lc:dk,Math.sin(a)*r,.6+t*H*.85,Math.cos(a)*r,a,rr(-1.2,.1),rr(.25,.45),1.4)}}
  else{for(let j=0;j<cnt(9);j++){const t=j/9,y=.55+t*(H-.6),r=W*(1-t*.82);cone(dk,0,y+.05,0,r*1.5,H*.14);for(let i=0;i<14;i++){const a=i*TAU/14+j;leaf('nd',lc,Math.sin(a)*r*.4,y,Math.cos(a)*r*.4,a,-.25,r*.65,2.2)}
    if(fruiting&&j%2===0&&j<7)put(p.ic,'#7a5230',Math.sin(j*2)*r*.8,y-.1,Math.cos(j*2)*r*.8,.1,.17,.1)}cone(lc,0,H,0,W*.22,H*.16)}
 }
 else if(form==='vine'){
  const h=H,w=Math.max(.3,W*.8),wood='#a8845a';for(const sx of[-w,w])rod(wood,sx,0,0,sx,h,0,.05);for(const t of[.45,.72,1])rod(wood,-w-.05,h*t,0,w+.05,h*t,0,.035);
  const n=cnt(48),sz=lt==='sp'?.3:lt==='cp'?.24:.19;let px=0,py=0,pz=.03;
  for(let i=0;i<n;i++){const t=(i+1)/n,x=Math.sin(t*13)*w*.85*Math.min(1,t*2),y=t*h*1.02,z=Math.cos(t*13)*.07;rod('#5a8a30',px,py,pz,x,y,z,.022);px=x;py=y;pz=z;
   leaf(lt,lc,x,y,z,rr(-1.2,1.2)+(i%3===0?Math.PI:0),rr(-.5,.35),sz*rr(.8,1.25));if(i%2)leaf(lt,lc,x+rr(-.2,.2),y+rr(-.1,.05),z,rr(-.8,.8),rr(-.4,.2),sz)}
  if(fruiting&&d.fc){const m=d.fr==='grape'?7:d.fr==='flower'||d.fr==='berry'?14:9;for(let i=0;i<m;i++){const x=rr(-w,w)*.85,y=rr(.3,.92)*h,z=(i%3===2?-.13:.14);rod('#5a8a30',x,y+fs*.9,0,x,y+fs*.5,z,.012);fruit(x,y,z)}}
 }
 else if(form==='creeper'){
  const n=cnt(4);for(let s=0;s<n;s++){const a=s*TAU/4+.6;let px=0,pz=0;for(let i=1;i<=6;i++){const r=W*i/6*1.05,b=a+Math.sin(i*1.7+s)*.35,x=Math.sin(b)*r,z=Math.cos(b)*r;rod('#5a8a34',px,.04,pz,x,.05,z,.028);px=x;pz=z;
     for(const e of[-1,1]){const lx=x+Math.sin(b+e*1.6)*.1,lz=z+Math.cos(b+e*1.6)*.1,ly=.1+R()*.14;rod('#6a9a3a',x,.04,z,lx,ly,lz,.014);leaf(lt,lc,lx,ly,lz,b+e*1.3+R(),rr(0,.4),rr(.15,.24))}
     if(!young&&i===3)put(p.cup,'#f4d018',x,.18,z,.09,.08,.09)}}
  if(fruiting&&d.fc){if(d.fr==='long'&&(id.startsWith('ubi')))for(let i=0;i<5;i++){const a=i*1.26;put(p.sp,fc,Math.sin(a)*.24,.04,Math.cos(a)*.24,fs*.7,fs*.6,fs*1.6,0,a)}
   else{const m=fs>.24?2:3;for(let i=0;i<m;i++){const a=i*TAU/m+1.3;fruit(Math.sin(a)*W*.55,fs*.48,Math.cos(a)*W*.55,fs,a)}}}
 }
 else if(form==='shrub'){
  const tea=V==='cone',multi=V==='multi';rod('#6a5030',0,0,0,0,H*.45,0,.07*k+.02);const cl_=[];
  for(let i=0;i<5;i++){const a=i*1.26+R(),r=i?W*.55:0,y=H*(i?rr(.45,.75):.82);cl_.push([Math.sin(a)*r,y,Math.cos(a)*r,W*(tea?.48*(1.6-y/H):.52),H*.2]);rod('#6a5030',0,H*.15,0,Math.sin(a)*r,y,Math.cos(a)*r,.03)}
  const sz={sm:.11,pm:.24,ln:.22,wv:.21}[lt]||.17;
  if(multi)for(const c of cl_)for(let i=0;i<cnt(16);i++){const an=i*2.4,yy=R()*2-1;leaf(lt,['#d88c1c','#c83018','#4c8a2c','#e8c828','#8a2430'][i%5],c[0]+Math.sin(an)*c[3]*.7,c[1]+yy*c[4],c[2]+Math.cos(an)*c[3]*.7,an,rr(-.3,.5),sz*1.3)}
  else canopy(cl_,cnt(22),sz);
  if(stage===2&&d.fr==='flower')for(let i=0;i<10;i++){const c=cl_[i%5];cone('#8ac050',c[0]+rr(-.15,.15),c[1]+c[4]*.8,c[2]+rr(-.15,.15),.035,.09)}
 }
 else if(form==='bush'){
  const hedge=V==='hedge',h=H,w=W;
  if(hedge){rod('#5a4a30',0,0,0,0,h*.5,0,.09);for(let i=0;i<cnt(150);i++){const a=R()*TAU,r=Math.sqrt(R())*w;leaf('sr',i%6===0&&fruiting?'#9ad048':lc,Math.sin(a)*r,h*rr(.35,.92),Math.cos(a)*r,a,rr(.2,1),.14)}put(p.ic,dk,0,h*.55,0,w*1.5,h*.55,w*1.5)}
  else{const stems=cnt(lt==='nd'?18:10),needle=lt==='nd',curl=V==='curl';
   for(let s=0;s<stems;s++){const a=s*2.4,r=s/stems*w*.75,x=Math.sin(a)*r,z=Math.cos(a)*r,y=h*rr(.6,1);rod('#5a8a34',x*.25,0,z*.25,x,y,z,needle?.022:.018);
    for(let j=1;j<=5;j++){const t=j/5,X=x*(.25+.75*t),Z=z*(.25+.75*t),ln=needle?.11:curl?.1:lt==='cp'?.17:.13;leaf(lt,j%2?lc:dk,X,y*t,Z,a+j*2.1,rr(0,.5),ln);leaf(lt,lc,X,y*t,Z,a+j*2.1+Math.PI,rr(0,.5),ln)}
    if(!young&&V==='flower'){for(let q=0;q<4;q++)ball(id==='kenikir'?'#e070b0':'#e8e0f8',x+rr(-.02,.02),y+.02+q*.035,z+rr(-.02,.02),.035)}}}
  if(fruiting&&d.fc)for(let i=0;i<14;i++){const a=i*2.4,r=w*rr(.35,.8),y=h*rr(.25,.75);if(d.fr==='ball')ball(fc,Math.sin(a)*r*.8,.05,Math.cos(a)*r*.8,fs,fs*.7,fs);else fruit(Math.sin(a)*r,y,Math.cos(a)*r)}
 }
 else if(form==='rosette'){
  const spiral=V==='spiral',stalk=V==='stalk',n=cnt(spiral?36:V==='fat'?14:22);
  for(let i=0;i<n;i++){const a=i*(spiral?2.55:2.4),t=i/n,up=.2+t*1.05,L=W*(.95-t*.4),y=spiral?t*H*.6:.02;
   if(spiral){leaf('gr',lc,0,y,0,a,up*.8,H*.75,1.2)}
   else if(stalk||V==='fat'){const x=Math.sin(a)*W*.25*(1-t*.5),z=Math.cos(a)*W*.25*(1-t*.5),yy=H*(.35+t*.4);rod(V==='fat'?'#e8f0d0':id==='seledri'?'#a8d870':'#d8e8b8',0,0,0,x,yy,z,V==='fat'?.085:.04);leaf(lt,i%2?lc:dk,x,yy,z,a,.55+t*.6,L*.65,V==='fat'?1.15:1)}
   else leaf(lt,i%3?lc:dk,0,y+t*.05,0,a,up,L,V==='whiteflower'?1.2:1)}
  if(!young&&(V==='flower'||V==='spikelet'))for(let i=0;i<5;i++){const x=rr(-.1,.1),z=rr(-.1,.1);rod('#6a9a48',0,.05,0,x,H*1.2,z,.02);for(let j=0;j<5;j++)ball(V==='flower'?'#f4f4d8':'#8a9a50',x+rr(-.03,.03),H*1.2-j*.03,z+rr(-.03,.03),.045)}
  if(!young&&V==='whiteflower')for(let i=0;i<4;i++)for(let j=0;j<4;j++)leaf('rd',j?'#fdfdfd':'#b060d0',Math.sin(i*1.6)*.1,.1,Math.cos(i*1.6)*.1,j*1.57,.3,.08);
  if(fruiting&&d.fc)for(let i=0;i<9;i++){const a=i*2.4,r=W*rr(.45,.85);if(d.fr==='long')fruit(Math.sin(a)*r*.6,.14,Math.cos(a)*r*.6,fs,a);else{rod('#5a9a34',0,.1,0,Math.sin(a)*r,.16,Math.cos(a)*r,.012);fruit(Math.sin(a)*r,.11,Math.cos(a)*r);ball('#3f8a2a',Math.sin(a)*r,.11+fs*.7,Math.cos(a)*r,fs*.8,fs*.2,fs*.8)}}
 }
 else if(form==='head'){
  const tall=V==='tall',flower=V==='cauli'||V==='broc';
  const n=cnt(14);for(let i=0;i<n;i++){const a=i*2.4;leaf(lt,i%2?lc:dk,0,.04,0,a,tall?rr(.85,1.3):rr(.15,.55),tall?H*rr(.85,1.1):W*rr(.75,1),tall?.85:1.2)}
  if(!young){const s=fruiting?1:.6;
   if(V==='cauli'||V==='broc'){const col=V==='cauli'?'#f4eed8':'#2f6a30';rod('#a8c888',0,0,0,0,H*.45,0,.13);for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26)*W*.42*s;ball(col,Math.sin(a)*r,H*.55-r*r*.8,Math.cos(a)*r,.14*s)}}
   else if(tall){for(let i=0;i<9;i++)leaf(lt,i%2?'#d8f0a8':lc,0,.08,0,i*2.4,1.38,H*.85,.8)}
   else{const col=new THREE.Color(lc).lerp(new THREE.Color('#ffffff'),.22).getStyle();ball(col,0,W*.3*s,0,W*.8*s,W*.68*s,W*.8*s);for(let i=0;i<5;i++)leaf('rd',lc,0,.06,0,i*1.26,1.15,W*.7*s,1.25)}}
 }
 else if(form==='grass'){
  const sugar=V==='sugar',spear=V==='spear',onion=V==='onion',lemon=V==='lemon';
  if(sugar){for(let c=0;c<cnt(6);c++){const a=c*2.4,x=Math.sin(a)*.18*(c>0),z=Math.cos(a)*.18*(c>0),h=H*rr(.75,1);for(let i=0;i<8;i++){rod(fc,x,h*i/8,z,x*1.2,h*(i+.93)/8,z*1.2,.085);put(p.cy,'#d8d090',x,h*i/8,z,.1,.02,.1)}for(let j=0;j<6;j++)leaf('gr',lc,x*1.2,h-.05,z*1.2,a+j*1.1,rr(.3,1.2),.8)}}
  else if(spear){for(let c=0;c<cnt(8);c++){const a=c*2.4,x=Math.sin(a)*rr(.05,.3),z=Math.cos(a)*rr(.05,.3),h=fruiting&&c%2?rr(.25,.45):H*rr(.6,1);rod('#6a9a48',x,0,z,x,h,z,.05);if(fruiting&&c%2)cone('#5a6a50',x,h+.05,z,.07,.14);else for(let j=0;j<22;j++)leaf('nd',lc,x,h*rr(.35,1),z,R()*TAU,rr(.1,1.1),.18,1.2)}}
  else if(onion||lemon){for(let c=0;c<cnt(9);c++){const a=c*2.4,r=rr(.02,W*.5),x=Math.sin(a)*r,z=Math.cos(a)*r;rod(lemon?'#e0e4b8':'#f0f4e0',x,0,z,x,H*.25,z,.05);for(let j=0;j<4;j++){if(onion)rod(lc,x,H*.22,z,x+rr(-.14,.14),H*rr(.6,1),z+rr(-.14,.14),.028);else leaf('gr',lc,x,H*.2,z,a+j*1.7,rr(.8,1.35),H*rr(.6,.95),.7)}}}
  else{const rice=V==='rice',sorg=V==='sorghum',ripe=fruiting,col=ripe?'#c4a844':lc,gc=fc,n=cnt(sorg?7:16);
   for(let c=0;c<n;c++){const a=c*2.4,r=Math.sqrt(c/n)*W,x=Math.sin(a)*r,z=Math.cos(a)*r,h=H*rr(.7,1),ex=x+rr(-.12,.12),ez=z+rr(-.12,.12);rod(col,x,0,z,ex,h,ez,sorg?.04:.018);
    for(let j=0;j<3;j++)leaf('gr',ripe&&j?'#b89a3c':lc,x,h*(.15+j*.22),z,a+j*2.3,rr(.6,1.2),H*.4,sorg?1.6:.8);
    if(!young){const g=ripe?gc:'#a8c060';
     if(sorg)for(let q=0;q<22;q++)ball(g,ex+rr(-.07,.07),h+rr(0,.22),ez+rr(-.07,.07),.055);
     else if(V==='millet')for(let q=0;q<9;q++)ball(g,ex+q*q*.0025,h+q*.028-(q>5?(q-5)*.035:0),ez,.055);
     else if(rice||V==='oat')for(let q=0;q<7;q++){const t=q/6,X=ex+Math.sin(a)*t*(V==='oat'?.08:.2)+(V==='oat'?rr(-.08,.08):0),Y=h+Math.sin(t*(rice?2.6:1.5))*.1;ball(g,X,Y,ez+Math.cos(a)*t*.2+(V==='oat'?rr(-.08,.08):0),.028,.062,.028)}
     else{for(let q=0;q<8;q++)ball(g,ex+(q%2?.018:-.018),h+q*.028,ez,.034,.055,.034);for(let q=0;q<5;q++)rod(g,ex,h+q*.04,ez,ex+rr(-.07,.07),h+q*.04+(V==='barley'?.24:.11),ez+rr(-.07,.07),.006)}}}}
 }
 else if(form==='maize'){
  for(let c=0;c<3;c++){const x=[0,-.25,.24][c],z=[0,.16,.12][c],h=H*[1,.82,.9][c];rod('#7a9a3a',x,0,z,x,h,z,.08*k+.02);
   for(let i=1;i<cnt(9);i++){const y=i*h/10,a=i*2.6+c,q=H*.3;put(p.cy,'#8aac48',x,y,z,.09*k+.02,.03,.09*k+.02);leaf('gr',lc,x,y,z,a,.95,q,1.5)}
   if(!young){for(let i=0;i<8;i++){const a=i*.8;rod('#d8c06a',x,h,z,x+Math.sin(a)*.18,h+rr(.12,.3),z+Math.cos(a)*.18,.015)}}
   if(fruiting){const a=c*2.1+.8,y=h*.45,X=x+Math.sin(a)*.1,Z=z+Math.cos(a)*.1;put(p.sp,fc,X,y,Z,fs*.85,fs*2.3,fs*.85,.35,a);for(let j=0;j<6;j++)for(let i=0;i<5;i++){const b=i*1.26+j*.4;ball(fc,X+Math.sin(b)*fs*.34,y-fs+j*fs*.4,Z+Math.cos(b)*fs*.34,fs*.3)}
    for(const e of[0,2,4])leaf('ln','#b4cc6a',x,y-fs*1.3,z,a+(e-2)*.35,1.25,fs*2.4,1.3);for(let i=0;i<5;i++)rod('#a05a30',X,y+fs,Z,X+rr(-.08,.08),y+fs*1.7,Z+rr(-.08,.08),.008)}}
 }
 else if(form==='root'){
  const tube=V==='',gr=V==='bulb',n=cnt(gr?8:11);
  for(let i=0;i<n;i++){const a=i*2.4,h=H*rr(.6,1),x=Math.sin(a)*W*.4,z=Math.cos(a)*W*.4;
   if(lt==='gr')rod(lc,0,.08,0,x*.7,h,z*.7,.03);
   else{rod(id==='bit'?'#8a2040':'#6a9a40',0,.06,0,x*.5,h*.55,z*.5,.02);if(lt==='cp')leaf('cp',lc,x*.5,h*.5,z*.5,a,.8,h*.6,1.2);else leaf(lt,lc,x*.5,h*.55,z*.5,a,.65,h*.55)}}
  if(!young){const s=fs*(fruiting?1.25:.75);
   if(d.fr==='long'){put(p.cn,fc,0,.02,0,s,s*2,s,Math.PI);ball(fc,0,.11,0,s*.95,s*.55,s*.95)}
   else if(d.fr==='bulb'){ball(fc,0,s*.4,0,s*1.15,s,s*1.15);cone(fc,0,s*.9,0,s*.45,s*.55);for(let i=0;i<6;i++){const a=i*1.05;rod('#d8c8a0',0,.02,0,Math.sin(a)*s*.8,0,Math.cos(a)*s*.8,.008)}}
   else{ball(fc,0,s*.35,0,s,s*.95,s);rod(fc,0,0,0,.02,-.05,0,.02)}}
 }
 else if(form==='ground'){
  const n=cnt(V==='flower'?26:18);for(let i=0;i<n;i++){const a=i*2.4,r=Math.sqrt(i/n)*W,x=Math.sin(a)*r,z=Math.cos(a)*r,h=H*rr(.4,1);rod('#6a9a38',x*.3,.02,z*.3,x,h,z,.012);
   if(lt==='cp')for(let j=0;j<4;j++)leaf('ov',lc,x,h,z,j*1.57+a,.3,.11);else leaf(lt,lc,x,h,z,a,.25,lt==='sm'?.08:.15);
   if(lt==='sm')for(let j=0;j<5;j++)leaf('sm',lc,x*rr(.5,1),h*j/5,z*rr(.5,1),R()*TAU,.3,.07);
   if(!young&&i%3===0)ball(V==='flower'?'#c890e0':'#f4d018',x,h+.04,z,.04)}
  if(fruiting&&d.fc)for(let i=0;i<9;i++){const a=i*2.4,r=W*rr(.5,.9),x=Math.sin(a)*r,z=Math.cos(a)*r;ball(fc,x,.035,z,fs*.6,fs*.5,fs*.6);ball(fc,x+fs*.45,.035,z,fs*.55,fs*.45,fs*.55)}
 }
 else if(form==='cassava'){
  for(let c=0;c<cnt(3);c++){const a=c*2.1,x=Math.sin(a)*.45*W,z=Math.cos(a)*.45*W,h=H*rr(.75,1);rod('#9a8a6a',0,0,0,x,h,z,.055);for(let i=2;i<9;i++)ball('#7a6a50',x*i/9,h*i/9,z*i/9,.065,.03,.065);
   for(let i=0;i<cnt(11);i++){const b=i*2.4,y=h*rr(.6,1),X=x*(y/h),Z=z*(y/h),ex=X+Math.sin(b)*.28,ez=Z+Math.cos(b)*.28;rod('#b84040',X,y,Z,ex,y+.1,ez,.016);leaf('pm',lc,ex,y+.1,ez,b,rr(-.2,.3),.3*k+.06)}}
  if(fruiting)for(let i=0;i<5;i++){const a=i*1.26;put(p.cn,fc,Math.sin(a)*.3,.04,Math.cos(a)*.3,fs*.45,fs*1.8,fs*.45,1.62,a+Math.PI)}
 }
 else if(form==='rhizome'){
  const tall=V==='tall'||V==='torch';for(let c=0;c<cnt(7);c++){const a=c*2.4,r=c?rr(.08,W*.55):0,x=Math.sin(a)*r,z=Math.cos(a)*r,h=H*rr(.65,1),ex=x*1.35,ez=z*1.35;rod(V==='red'?'#a83c48':'#7a9a48',x,0,z,ex,h,ez,.03);
   const broad=lt==='ov';for(let i=1;i<=(broad?4:8);i++){const t=i/(broad?5:9),b=a+i*Math.PI+c;leaf(lt,lc,x+(ex-x)*t,h*t+(broad?h*.1:0),z+(ez-z)*t,b,broad?rr(.7,1.1):rr(.15,.7),broad?h*.55:tall?.42:.25,broad?.75:1)}
   if(!young&&c<2){if(V==='torch'){const fx=x+.2,fz=z;rod('#6a8a3a',fx,0,fz,fx,H*.45,fz,.035);for(let i=0;i<14;i++)leaf('ln','#e8305a',fx,H*.45,fz,i*2.4,.3+i*.075,.22);cone('#c81840',fx,H*.52,fz,.12,.2)}
    else if(V==='pink'||V==='white'){for(let i=0;i<12;i++)leaf('rd',V==='pink'&&i>6?'#e870a0':'#f0f4d0',ex,h-.15+i*.022,ez,i*2.4,.4,.11)}}}
  if(fruiting){const g=d.fc||'#d8b878';for(let i=0;i<13;i++){const a=i*2.4,r=rr(.08,.34);put(p.sp,g,Math.sin(a)*r,.045,Math.cos(a)*r,.16,.085,.09,0,a+1.57)}}
 }
 else if(form==='flower'){
  const stems=cnt(V==='sun'&&H>1?3:V==='orchid'?3:V==='ball'?5:7),bud=stage<3;
  const nl=cnt(V==='tulip'?9:20);for(let i=0;i<nl;i++){const a=i*2.4;
   if(V==='tulip'||V==='lily'||V==='bird'||V==='orchid')leaf(lt==='gr'?'gr':V==='orchid'?'ov':'ln',lc,0,.02,0,a,V==='orchid'?rr(.1,.6):rr(.8,1.35),V==='bird'?H*.75:V==='orchid'?.28:H*.6,V==='bird'?1.5:1);
   else{const r=W*rr(.1,.65),y=H*rr(.08,.65),x=Math.sin(a)*r,z=Math.cos(a)*r;rod('#4f8a30',x*.4,y*.6,z*.4,x,y,z,.012);leaf(lt,i%2?lc:dk,x,y,z,a,rr(-.2,.4),V==='sun'?.26:lt==='nd'?.1:.16)}}
  for(let s=0;s<stems;s++){const a=s*2.4+1,r=s?W*rr(.2,.75):0,x=Math.sin(a)*r,z=Math.cos(a)*r,h=H*(s?rr(.65,.95):1);
   rod(V==='orchid'?'#6a5a30':'#4f8a30',x*.3,0,z*.3,x,h,z,V==='sun'&&H>1?.055:.02);
   if(young)continue;const q=d.fs*(bud?.45:1),c2=bud?new THREE.Color(fc).lerp(new THREE.Color(lc),.45).getStyle():fc;
   if(bud&&V!=='spike'){put(p.pear,c2,x,h+q*.4,z,q,q*1.5,q);continue}
   const ring=(n,col,len,up,shape,off=0,y=h)=>{for(let i=0;i<n;i++)leaf(shape,col,x,y,z,i*TAU/n+off,up,len,1)};
   switch(V){
    case'rose':ring(6,c2,q*.95,.25,'rd');ring(5,c2,q*.75,.75,'rd',.5);ring(4,c2,q*.55,1.2,'rd',.2);ball(c2,x,h+q*.3,z,q*.5);break;
    case'tulip':put(p.cup,fc,x,h+q*.45,z,q*1.05,q*1.45,q*1.05);ring(3,c2,q*1.1,1.25,'ov');break;
    case'daisy':case'sun':{const n=V==='sun'?18:14,ty=.95;const fx=x,fz=z+.03;for(let i=0;i<n;i++){const b=i*TAU/n;put(p.leaf.ln,c2,fx,h,fz,q*1.2,q,q,-Math.sin(b)*(V==='sun'?1.2:.15),V==='sun'?Math.cos(b)*1.57:b,0)}
      if(V==='sun'){for(let i=0;i<n;i++){const b=i*TAU/n;rod(c2,fx,h,fz,fx+Math.cos(b)*q*.85,h+Math.sin(b)*q*.85,fz+.02,q*.2)}put(p.sp,'#4a2a10',fx,h,fz+.04,q*.9,q*.9,q*.35)}
      else ball(id==='daisy'?'#f4c010':'#6a3a10',fx,h+.02,fz,q*.55,q*.3,q*.55);break}
    case'pom':for(let i=0;i<34;i++){const yy=R(),an=i*2.4;leaf('ln',c2,x,h+yy*q*.4,z,an,yy*1.4-.1,q*.85)}break;
    case'ball':for(let i=0;i<30;i++){const yy=1-2*(i+.5)/30,rd=Math.sqrt(1-yy*yy),an=i*2.4,px=x+Math.cos(an)*rd*q*.7,py=h+yy*q*.55,pz=z+Math.sin(an)*rd*q*.7;for(let j=0;j<4;j++)leaf('sm',i%3?c2:'#8cacf8',px,py,pz,j*1.57,.3,q*.3)}break;
    case'spike':for(let i=0;i<22;i++){const t=i/22,an=i*2.4,rr_=q*.55*(1-t*.6);if(bud&&i>10)break;ball(c2,x+Math.sin(an)*rr_,h-H*.22+t*H*.32,z+Math.cos(an)*rr_,q*(.8-t*.3))}break;
    case'whisker':for(let j=0;j<4;j++){const yy=h-j*.09;ring(4,fc,q*.7,.2,'sm',j,yy);for(let i=0;i<4;i++)rod('#d8c8f0',x,yy,z,x+rr(-.12,.12),yy+rr(.05,.16),z+rr(-.12,.12),.005)}break;
    case'umbel':for(let i=0;i<14;i++){const an=i*2.4,rr_=Math.sqrt(i/14)*W*.28,px=x+Math.sin(an)*rr_,pz=z+Math.cos(an)*rr_,py=h+.12-rr_*.2;rod('#6a9a40',x,h,z,px,py,pz,.006);ball(c2,px,py,pz,q*.45,q*.25,q*.45)}break;
    case'orchid':for(let j=0;j<5;j++){const t=j/5,X=x+Math.sin(a)*t*.28,Y=h+Math.sin(t*3)*.07-t*.1,Z=z+Math.cos(a)*t*.28+.02;rod('#6a5a30',x,h,z,X,Y,Z,.008);
       for(let i=0;i<5;i++){const b=i*TAU/5;put(p.leaf[i%2?'ov':'rd'],c2,X,Y,Z,q*.75,q*.75,q*.75,-Math.sin(b)*1.4,Math.cos(b)*1.57)}ball(id==='anggrekhitam'?'#181008':id==='anggrekbulan'?'#c02878':'#f0d040',X,Y-q*.15,Z+.025,q*.42,q*.35,q*.3)}break;
    case'lily':for(let i=0;i<6;i++)leaf('ln',c2,x,h,z,i*1.047,.5,q*1.25,1.4);for(let i=0;i<5;i++){const px=x+rr(-.07,.07),pz=z+rr(-.07,.07);rod('#c8d870',x,h,z,px,h+q,pz,.007);ball('#c87018',px,h+q,pz,.025)}break;
    case'bird':cone('#4a6a3c',x+.07,h,z,.07,.32,0,0,-1.57);for(let i=0;i<4;i++)leaf('ln',c2,x+i*.035,h+.02,z,i*.5-.8,1.3-i*.12,q*1.5);leaf('ln','#2838b0',x+.05,h+.04,z,1.57,.9,q*1.1);break;
    default:fruit(x,h,z,q)}}
 }
 else if(form==='large'){
  const n=cnt(lt==='cp'?5:id==='monstera'?11:9),anth=V===''&&d.fr==='spathe';
  for(let i=0;i<n;i++){const a=i*2.4,t=i/n,h=H*(lt==='cp'?.75:rr(.4,.85)),r=W*(.15+.3*R()),x=Math.sin(a)*r,z=Math.cos(a)*r;rod(lt==='cp'?'#8a9a6a':id==='aglaonema'?'#e8b8b0':'#4a6a34',0,0,0,x,h,z,lt==='cp'&&i===0?.09:.028);
   if(lt==='cp'){for(let j=0;j<3;j++){const b=a+j*2.1;rod('#6a8a48',x,h,z,x+Math.sin(b)*.2,h+.08,z+Math.cos(b)*.2,.022);leaf('cp',lc,x+Math.sin(b)*.2,h+.08,z+Math.cos(b)*.2,b,.1,W*.45,1.4)}}
   else{const col=id==='aglaonema'&&i%2?'#2c6a34':id==='caladium'&&i%3===0?'#f4d0dc':lc,L=H*(lt==='ar'?.55:.45)*rr(.8,1.15);leaf(lt,col,x,h,z,a,lt==='ar'?-.5:rr(-.15,.45),L);leaf('nd',id==='alokasia'?'#e8f0e0':'#8aac68',x,h+.012,z,a,lt==='ar'?-.5:.1,L*.85,1.2)}}
  if(!young&&anth)for(let i=0;i<5;i++){const a=i*1.3+.4,x=Math.sin(a)*W*.45,z=Math.cos(a)*W*.45,h=H*rr(.75,1.05);rod('#5a7a34',0,0,0,x,h,z,.02);fruit(x,h,z,fs,a)}
  if(fruiting&&d.fr==='ball')for(let i=0;i<5;i++){const a=i*1.26;ball(fc,Math.sin(a)*.17,.05,Math.cos(a)*.17,fs,fs*.75,fs)}
 }
 else if(form==='fern'){
  if(V==='stag'){rod('#6a4a2a',0,0,0,0,H*.9,0,.16);for(let i=0;i<cnt(9);i++){const a=rr(-1.3,1.3),y=H*.75;leaf('ov',lc,0,y,.08,a,rr(-.9,-.1),.35);leaf('pm',lc,Math.sin(a)*.2,y-.2,.08+Math.cos(a)*.2,a,-.8,.4)}leaf('rd','#9a8a58',0,H*.6,.08,0,1.4,.4)}
  else{const maiden=V==='maiden',n=cnt(22);for(let i=0;i<n;i++){const a=i*2.4,up=rr(.35,1.35),L=W*rr(.75,1.1);
    if(maiden){const x=Math.sin(a)*L*.7,z=Math.cos(a)*L*.7,y=H*rr(.5,1);rod('#2a1a14',0,0,0,x,y,z,.01);for(let j=1;j<=5;j++)leaf('fn',lc,x*j/5,y*j/5,z*j/5,a+(j%2?1.3:-1.3),.2,.09)}
    else{const x=Math.sin(a)*Math.cos(up)*L*.55,z=Math.cos(a)*Math.cos(up)*L*.55,y=Math.sin(up)*L*.55;leaf('cp',lc,0,.04,0,a,up,L*.6,.85);leaf('cp',i%2?lc:dk,x,.04+y,z,a,up-1.15,L*.62,.75)}}}
 }
 else if(form==='bonsai'){
  const pc=['#7a4a3a','#3a5a6a','#8a8880','#5a3a2a'][seed%4],h=H*(stage===1?.7:1);
  put(new THREE.CylinderGeometry(.5,.38,1,12),pc,0,.09,0,W*1.5,.18,W*1.1);put(p.cy,'#4a3020',0,.19,0,W*1.3,.03,W*.9);
  const casc=V==='cascade',pts=casc?[[0,.18,0],[.14,h*.6,0],[-.08,h*.8,0],[.28,h*.72,.05],[.5,h*.45,.08]]:[[0,.18,0],[.15,h*.42,0],[-.12,h*.62,.05],[.04,h*.85,0],[.02,h,0]];
  for(let i=0;i<4;i++)rod('#6a4a34',...pts[i],...pts[i+1],.15-i*.028);for(const e of[-1,1])rod('#6a4a34',0,.25,0,e*.2,.19,.08*e,.06);
  const pads=casc?[[pts[2],.3],[pts[3],.24],[pts[4],.2],[[-.3,h*.62,0],.2]]:[[pts[4],.26],[[.36,h*.62,.06],.24],[[-.38,h*.52,-.04],.26],[[.05,h*.72,-.28],.18]];
  for(const[c,r]of pads.slice(0,young?2:4)){rod('#6a4a34',pts[2][0],pts[2][1],pts[2][2],c[0],c[1],c[2],.035);const rr_=r*W*1.7;put(p.ic,V==='bloom'&&fruiting?'#e880a8':dk,c[0],c[1],c[2],rr_*1.6,rr_*.65,rr_*1.6);
   for(let i=0;i<cnt(26);i++){const a=i*2.4,q=Math.sqrt(R())*rr_;leaf(lt,V==='bloom'?(fruiting?(i%3?'#f4a0c0':'#fcd0e0'):'#5a9a44'):lc,c[0]+Math.sin(a)*q,c[1]+rr(-.02,rr_*.35),c[2]+Math.cos(a)*q,a,V==='pine'?.5:.15,.09)}}
  for(let i=0;i<5;i++)ball(i%2?'#5a8a38':'#9a9a90',rr(-W*.55,W*.55),.21,rr(-W*.4,W*.4),.07,.04,.07);
 }
 else if(form==='cactus'){
  const spines=(x,y,z,r,hh,n)=>{for(let i=0;i<n;i++){const a=i*2.4,yy=rr(-.45,.45)*hh;cone('#f0ead0',x+Math.sin(a)*r,y+yy,z+Math.cos(a)*r,.016,.075,Math.cos(a)*1.57,0,-Math.sin(a)*1.57)}};
  const col=(x,z,y0,h,r)=>{put(p.cy,lc,x,y0+h/2,z,r*2.2,h,r*2.2);ball(lc,x,y0+h,z,r*1.7,r*1.3,r*1.7);for(let i=0;i<8;i++){const a=i*TAU/8;rod(dk,x+Math.sin(a)*r,y0,z+Math.cos(a)*r,x+Math.sin(a)*r*.85,y0+h,z+Math.cos(a)*r*.85,r*.4)}spines(x,y0+h/2,z,r*1.25,h,cnt(36))};
  const bloom=(x,y,z,s=fs)=>{if(!fruiting)return;for(let i=0;i<9;i++)leaf('ln',fc,x,y,z,i*.7,.7,s*1.3);ball('#f4d018',x,y+s*.35,z,s*.45)};
  if(V==='column'){col(0,0,0,H,.11);bloom(0,H+.1,0);if(!young){col(.24,.1,0,H*.55,.08);bloom(.24,H*.55+.08,.1)}}
  else if(V==='branch'){col(0,0,0,H,.14);bloom(0,H+.12,0);if(!young)for(const[s,y,h]of[[-1,H*.38,H*.34],[1,H*.55,H*.28]]){rod(lc,0,y,0,s*.34,y+.05,0,.17);col(s*.34,0,y,h,.085);bloom(s*.34,y+h+.08,0)}}
  else if(V==='barrel'){const r=W*.45*k+.04;ball(lc,0,r*.85,0,r*2,r*1.8,r*2);for(let i=0;i<14;i++){const a=i*TAU/14;for(let j=0;j<6;j++){const t=-.8+j*.32,q=Math.sqrt(1-t*t)*r;cone('#f0d040',Math.sin(a)*q*1.02,r*.85+t*r*.9,Math.cos(a)*q*1.02,.022,.085,Math.cos(a)*1.4,0,-Math.sin(a)*1.4)}}for(let i=0;i<6;i++)bloom(Math.sin(i*1.05)*.07,r*1.75,Math.cos(i*1.05)*.07,fs*.8)}
  else if(V==='pad'){const pad=(x,y,z,s,rz)=>{put(p.sp,lc,x,y,z,s*.75,s,s*.2,0,0,rz);for(let i=0;i<10;i++){const a=i*2.4,q=R()*.33*s;for(const e of[-1,1])ball('#f0e8c8',x+Math.sin(a)*q,y+Math.cos(a)*q*1.3,z+e*s*.1,.02)}};
    pad(0,H*.24,0,H*.5,0);if(!young){pad(-.2,H*.6,0,H*.42,.5);pad(.22,H*.57,0,H*.4,-.55);pad(-.28,H*.9,0,H*.28,.2);bloom(-.3,H*1.04,0);bloom(.33,H*.78,0)}else pad(.08,H*.55,0,H*.35,-.3)}
  else if(V==='graft'){col(0,0,0,H*.6,.055);ball(fc,0,H*.72,0,.24*k+.04,.2*k+.03,.24*k+.04);spines(0,H*.72,0,.13,.18,cnt(24))}
  else if(V==='xmas'){for(let s=0;s<cnt(10);s++){const a=s*2.4;let x=0,y=.1,z=0,up=1.1;for(let i=0;i<4;i++){const nx=x+Math.sin(a)*Math.cos(up)*.13,ny=y+Math.sin(up)*.13,nz=z+Math.cos(a)*Math.cos(up)*.13;leaf('sr',lc,x,y,z,a,up,.15);x=nx;y=ny;z=nz;up-=.55}bloom(x,y,z,fs*.9)}}
  else{for(let i=0;i<cnt(7);i++){const a=i*2.4,r=i?W*.45:0,x=Math.sin(a)*r,z=Math.cos(a)*r,h=H*(i?rr(.3,.7):1);for(let j=0;j<4;j++)rod(j%2?lc:dk,x*(j/4+.3),h*j/4,z*(j/4+.3),x*((j+1)/4+.3),h*(j+1)/4,z*((j+1)/4+.3),.085-j*.008);if(fruiting)for(let q=0;q<6;q++)leaf('rd',fc,x*1.3,h,z*1.3,q*1.05,.6,fs*1.6);for(let q=0;q<6;q++)leaf(lt,lc,x*rr(.6,1.2),h*rr(.3,.9),z*rr(.6,1.2),R()*TAU,.4,.09)}}
 }
 else if(form==='dragon'){
  rod('#8a7a62',0,0,0,0,H*.72,0,.12);put(new THREE.TorusGeometry(.5,.07,6,16),'#6a5a42',0,H*.72,0,W*.8,W*.8,.5,1.57);
  const arm=(x0,y0,z0,x1,y1,z1)=>{rod(lc,x0,y0,z0,x1,y1,z1,.075);for(let i=1;i<5;i++){const t=i/5,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,z=z0+(z1-z0)*t;leaf('sr',lc,x,y,z,i*1.9,.3,.11)}};
  for(let i=0;i<cnt(4);i++)arm(.08*Math.sin(i*1.6),i*H*.18,.08*Math.cos(i*1.6),.08*Math.sin(i*1.6+1.2),(i+1)*H*.18,.08*Math.cos(i*1.6+1.2));
  for(let i=0;i<cnt(11);i++){const a=i*2.4,x=Math.sin(a)*W*.55,z=Math.cos(a)*W*.55,y=H*rr(.78,.95),ey=H*rr(.25,.55);arm(0,H*.72,0,x,y,z);arm(x,y,z,x*1.45,ey,z*1.45);
   if(fruiting&&i%2===0){const fx=x*1.45,fz=z*1.45;put(p.sp,fc,fx,ey-.08,fz,fs,fs*1.25,fs);for(let q=0;q<9;q++)leaf('ln',q%3?fc:'#8acc48',fx,ey-.08+rr(-.07,.05),fz,q*2.4,rr(.3,1.2),fs*.85)}
   else if(stage===2&&i%4===0)put(p.trum,'#fcf8e0',x*1.45,ey-.1,z*1.45,.18,.22,.18,Math.PI)}
 }
 else if(form==='succ'){
  if(V==='aloe'||V==='sans'){const sans=V==='sans',n=cnt(sans?11:15);for(let i=0;i<n;i++){const a=i*2.4,t=i/n,h=H*(sans?rr(.6,1.1):.95-t*.35),lean=sans?rr(.05,.25):.9-t*.75,x=Math.sin(a)*lean*h*.6,z=Math.cos(a)*lean*h*.6,bx=Math.sin(a)*.07,bz=Math.cos(a)*.07;
     if(sans){put(p.leaf.ln,d.fc,bx,0,bz,h*.55,h,h,-1.45+lean*.5,a);put(p.leaf.ln,lc,bx,.01,bz,h*.4,h*.97,h*.97,-1.45+lean*.5,a);for(let j=1;j<5;j++)leaf('nd','#1c3c24',bx,h*j/6,bz,a+1.57,0,h*.09,3)}
     else{const L=Math.hypot(x,h,z);put(p.cn,i%2?lc:dk,bx+x*.5,h*.5,bz+z*.5,.17,L,.09,Math.cos(a)*lean*.55,0,-Math.sin(a)*lean*.55);for(let j=1;j<5;j++)ball('#d8ecd0',bx+x*j/5,h*j/5,bz+z*j/5,.022)}}}
  else if(V==='rosette'||V==='hens'){const clusters=V==='hens'?[[0,0,1],[.22,.1,.6],[-.18,.18,.55],[-.12,-.2,.65],[.18,-.18,.5]]:[[0,0,1.1]];
     for(const[cx,cz,s]of clusters.slice(0,young?2:5)){const n=cnt(24);for(let i=0;i<n;i++){const t=i/n,a=i*2.4,L=W*.75*s*(1-t*.55),up=.12+t*1.2,col=t<.3&&V==='hens'?'#9a3a4a':lc;put(p.leaf.ov,col,cx,.03+t*.07*s,cz,L*.85,L,L,-up,a);if(t<.35&&V==='rosette')ball(d.fc,cx+Math.sin(a)*L*.9,.03+t*.07*s+Math.sin(up)*L*.8,cz+Math.cos(a)*L*.9,.03)}}
     if(fruiting&&V==='rosette')for(let i=0;i<3;i++){const x=Math.sin(i*2)*.15,z=Math.cos(i*2)*.15;rod('#c88a8a',0,.05,0,x,H*1.8,z,.015);for(let j=0;j<4;j++)put(p.bell,d.fc,x+rr(-.04,.04),H*1.8-j*.05,z+rr(-.04,.04),.05,.07,.05)}}
  else if(V==='zebra'){for(let i=0;i<cnt(18);i++){const a=i*2.4,t=i/18,h=H*(1.1-t*.3),lean=(1-t)*.7+.1,x=Math.sin(a)*lean*W*.7,z=Math.cos(a)*lean*W*.7;cone(lc,x*.6,h*.5,z*.6,.09,h*1.15,Math.cos(a)*lean,0,-Math.sin(a)*lean);for(let j=1;j<5;j++){const q=j/5;put(p.cy,'#e8f4e8',x*(.2+q*.8)+Math.sin(a)*.025,h*q,z*(.2+q*.8)+Math.cos(a)*.025,.08*(1-q*.6),.012,.08*(1-q*.6))}}}
  else if(V==='tail'){put(new THREE.CylinderGeometry(.5,.35,1,10),'#a86040',0,H*.75,0,.32,.2,.32);rod('#8a6a4a',0,0,0,0,H*.65,0,.05);for(let s=0;s<cnt(12);s++){const a=s*2.4,x=Math.sin(a)*.2,z=Math.cos(a)*.2;for(let j=0;j<9;j++){const q=j/9,y=H*.86-q*q*H*.75+Math.sin(q*3)*.05,X=x*(.4+q*1.1),Z=z*(.4+q*1.1);ball(j%2?lc:'#b0d4b4',X,y,Z,.06,.1,.06)}}}
  else if(V==='jade'){rod('#8a7050',0,0,0,0,H*.4,0,.12);for(let i=0;i<cnt(7);i++){const a=i*2.4,x=Math.sin(a)*W*.55,z=Math.cos(a)*W*.55,y=H*rr(.55,1);rod('#8a7050',0,H*.3,0,x,y,z,.05);for(let j=0;j<14;j++){const yy=rr(-.12,.12),b=R()*TAU;put(p.sp,j%4?lc:'#78c060',x+Math.sin(b)*.09,y+yy,z+Math.cos(b)*.09,.09,.035,.12,0,b,rr(-.5,.5))}}}
  else{ // kamboja / adenium: batang gemuk + tajuk bunga
    const ad=V==='adenium';if(ad)put(p.pear,'#a89878',0,H*.2,0,.42*k+.08,H*.42,.42*k+.08);const tips=[];for(let i=0;i<cnt(6);i++){const a=i*2.4,x=Math.sin(a)*W*.6,z=Math.cos(a)*W*.6,y=H*rr(.65,.95);rod('#a89878',0,ad?H*.3:0,0,x*.55,y*.7,z*.55,ad?.07:.13);rod('#a89878',x*.55,y*.7,z*.55,x,y,z,ad?.05:.09);tips.push([x,y,z])}
    for(const[x,y,z]of tips){for(let j=0;j<8;j++)leaf(lt,lc,x,y,z,j*.8,rr(.1,.6),ad?.16:.34);if(!young&&fruiting)for(let q=0;q<4;q++){const fx=x+rr(-.11,.11),fz=z+rr(-.11,.11),fy=y+.13+rr(0,.07);for(let j=0;j<5;j++)leaf('ov',d.fc,fx,fy,fz,j*TAU/5,.3,fs*.85);ball(ad?'#fcf0f0':'#f4c020',fx,fy+.02,fz,.035)}}}
 }
 else if(form==='aquatic'){
  put(new THREE.CylinderGeometry(.5,.5,1,18),'#2a6a7a',0,.015,0,W*1.9,.03,W*1.9);for(let i=0;i<14;i++){const a=i*TAU/14;ball('#8a8a80',Math.sin(a)*W*.97,.04,Math.cos(a)*W*.97,.18,.1,.18)}
  const lotus=V==='lotus',n=cnt(lotus?9:30);
  for(let i=0;i<n;i++){const a=i*2.4,r=W*Math.sqrt((i+1)/n)*.75,x=Math.sin(a)*r,z=Math.cos(a)*r;
   if(lotus){const y=H>.6?H*rr(.3,.85):.06,s=rr(.2,.34);if(H>.6)rod('#6a9a48',x*.6,0,z*.6,x,y,z,.022);put(p.cup,lc,x,y,z,s*1.6,s*.3,s*1.6)}
   else{const h=id==='genjer'?H*rr(.5,1):H*rr(.15,.5);rod('#7aaa48',x,0,z,x,h,z,.02);leaf(lt,i%2?lc:dk,x,h,z,a,.4,id==='genjer'?.3:.13)}}
  if(!young&&(lotus||V==='flower')){const q=fs||.1;for(let f=0;f<(lotus?3:4);f++){const x=Math.sin(f*2.2+1)*W*.35*(f>0),z=Math.cos(f*2.2+1)*W*.35*(f>0),y=H>.6?H*(1-f*.15):.14;if(H>.6)rod('#6a9a48',0,0,0,x,y,z,.025);
     if(!lotus){ball('#f4d820',x,H,z,.07);continue}if(!fruiting){put(p.pear,fc,x,y+.08,z,q,q*1.5,q);continue}for(let i=0;i<9;i++)leaf('ov',fc,x,y,z,i*.7,.45,q*1.4);for(let i=0;i<6;i++)leaf('ov',fc,x,y,z,i*1.05+.3,1.05,q);ball('#e8c830',x,y+.06,z,q*.6,q*.4,q*.6)}}
 }
 else if(form==='mushroom'){
  const log=V==='oyster'||V==='ear'||V==='shiitake',cap=(x,y,z,s,tilt)=>{
   if(V==='straw'){put(p.pear,lc,x,y+s*.5,z,s*.8,s*1.2,s*.8);put(p.sp,'#4a3c30',x,y+s*.85,z,s*.5,s*.35,s*.5)}
   else if(V==='ear'){put(p.cup,lc,x,y,z,s*1.2,s*.55,s,1.2,tilt)}
   else if(V==='oyster'){put(p.sp,lc,x,y,z,s*1.4,s*.3,s,.3,tilt);put(p.sp,'#f0ece0',x,y-s*.08,z,s*1.2,s*.16,s*.85,.3,tilt)}
   else if(V==='enoki'){rod(lc,x,0,z,x*1.4,y,z*1.4,s*.18);ball(lc,x*1.4,y,z*1.4,s*.45,s*.35,s*.45)}
   else{rod('#f0e8d0',x,y-s*.9,z,x,y,z,s*.34);put(p.sp,lc,x,y,z,s,s*(V==='button'?.75:.45),s);if(V==='shiitake')for(let i=0;i<6;i++)ball('#e8d8b8',x+Math.sin(i)*s*.28,y+s*.16,z+Math.cos(i)*s*.28,s*.12,s*.05,s*.12)}};
  if(log){for(const e of[-1,1])rod('#8a6a48',e*.3,0,0,e*.16,H,0,.17);for(let i=0;i<cnt(stage<3?12:24);i++){const e=i%2?1:-1,t=rr(.15,.95),x=e*(.3-.14*t)+e*.1,z=rr(-.14,.14);cap(x,t*H,z,rr(.09,.19)*(fruiting?1:.6),e*1.57+rr(-.5,.5))}}
  else{put(p.sp,V==='straw'?'#b89858':'#5a4030',0,.02,0,W*1.6,.1,W*1.6);if(V==='straw')for(let i=0;i<40;i++){const a=R()*TAU,r=R()*W*.75,b=R()*TAU;rod('#d8b860',Math.sin(a)*r,.05,Math.cos(a)*r,Math.sin(a)*r+Math.sin(b)*.14,.08,Math.cos(a)*r+Math.cos(b)*.14,.012)}
   for(let i=0;i<cnt(V==='enoki'?34:14);i++){const a=i*2.4,r=Math.sqrt(i/34)*W*(V==='enoki'?.7:1.2),s=rr(.1,.18)*(fruiting?1.15:.7);cap(Math.sin(a)*r,V==='enoki'?H*rr(.6,1)*(fruiting?1:.6):V==='straw'?.04:s*.95+.04,Math.cos(a)*r,s,a)}}
 }
for(let i=1;i<P.length;i+=3)if(P[i]<-.02)P[i]=-.02+P[i]*.02;
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.computeBoundingSphere();geo.computeBoundingBox();return geo}

/* ---------- data panen & katalog ---------- */
const CATS={B:['Tanaman buah','🍎'],S:['Sayuran','🥬'],P:['Tanaman pangan','🌾'],H:['Tanaman hias','🌺'],K:['Perkebunan','☕'],O:['Herbal & obat','🌿'],T:['Pohon tropis','🌴']};
const PH={B:[5.5,7],S:[6,7],P:[5.2,6.8],H:[5.8,7],K:[5,6.5],O:[5.5,6.8],T:[5,7]};
const SOIL={tree:'Lahan kebun, tanah gembur dalam',palm:'Lahan kebun berpasir, drainase baik',banana:'Tanah lembap kaya humus',papaya:'Tanah gembur tidak tergenang',pineapple:'Tanah berpasir agak asam',bamboo:'Tanah lembap tepi lahan',conifer:'Tanah kering berdrainase baik',vine:'Petak berpara-para (rambatan sudah termasuk)',creeper:'Bedengan gembur, menjalar di tanah',shrub:'Tanah gembur berkompos',bush:'Bedengan gembur',rosette:'Bedengan lembap',head:'Bedengan sejuk kaya kompos',grass:'Sawah / tanah basah',maize:'Ladang terbuka, sinar penuh',root:'Tanah gembur tanpa batu',ground:'Tanah berpasir gembur',cassava:'Ladang kering gembur',rhizome:'Tanah gembur ternaungi',flower:'Bedengan bunga berkompos',large:'Tanah berhumus ternaungi',fern:'Media lembap teduh',bonsai:'Pot bonsai (sudah termasuk)',cactus:'Media pasir, siram hemat',dragon:'Tiang panjat (sudah termasuk)',succ:'Media pasir porous',aquatic:'Kolam mini lumpur (sudah termasuk)',mushroom:'Baglog / media jerami lembap'};
const crops={},info={};
for(const id in S_){const d=S_[id],ph=d.form==='cactus'||d.form==='succ'?[6,7.5]:d.form==='mushroom'?[6,7]:PH[d.cat];
 const grow=Math.max(90,Math.min(1500,Math.round(Math.sqrt(d.price)*3.2))),sell=Math.round((d.price+9000*grow/72)/3/100)*100; // untung per menit setara komoditas lama
 crops[id]=[d.name,d.fc&&d.cat==='B'?'🍑':CATS[d.cat][1],d.price,sell,grow,ph[0],ph[1]];
 info[id]={cat:d.cat,soil:SOIL[d.form],desc:d.cat==='H'?'Tanaman hias; hasil potongnya bisa dijual.':d.cat==='T'?'Pohon tropis; hasil kayu/bibitnya bisa dijual.':'Panen '+d.name.toLowerCase()+' untuk dijual atau dimasak.'}}
const OLD={padi:['P','grass'],kangkung:['S','aquatic'],selada:['S','head'],wortel:['S','root'],tomat:['S','shrub'],cabai:['S','shrub'],terong:['S','shrub'],jagung:['P','maize'],bayam:['S','bush'],bawang:['S','root'],kentang:['P','bush'],mangga:['B','tree'],jati:['T','tree']};
for(const id in OLD)info[id]={cat:OLD[id][0],soil:SOIL[OLD[id][1]],desc:'Komoditas utama Toko Tani.'};

/* ---------- toko kartu 3D ---------- */
const PER=12,thumbs={},RP=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
let ctx=null,root=null,cat='',q='',page=0,queue=[],busy=false,view=null,det=null;
function makeView(w,h){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);
 const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,w/h,.05,60);s.add(new THREE.HemisphereLight(0xffffff,0x6a5a40,.85));const l=new THREE.DirectionalLight(0xfff0d0,.65);l.position.set(3,5,4);s.add(l);
 const soil=new THREE.Mesh(new THREE.CylinderGeometry(1,.9,1,24),new THREE.MeshLambertMaterial({color:'#6a4a30'})),holder=new THREE.Group();s.add(holder);holder.add(soil);return{r,s,c,holder,soil,mesh:null}}
function setPlant(v,id,stage){if(v.mesh){v.holder.remove(v.mesh);if(v.own)v.mesh.geometry.dispose()}
 const mine=!!S_[id],geo=mine?build(id,stage):ctx.geo(id,stage>=2);v.own=mine;const m=v.mesh=new THREE.Mesh(geo,ctx.mat);v.holder.add(m);
 geo.computeBoundingBox();const b=geo.boundingBox,h=Math.max(.25,b.max.y),w=Math.max(.25,-b.min.x,b.max.x,-b.min.z,b.max.z);
 v.soil.scale.set(w*.9,h*.06,w*.9);v.soil.position.y=-h*.03-.005;
 const fit=Math.max(h*.62,w*1.05/v.c.aspect,w*.8),dist=fit/Math.tan(15*Math.PI/180)+w*.6;v.c.position.set(0,h*.5+dist*.28,dist*.96);v.c.lookAt(0,h*.46,0)}
function pump(){if(busy||!root)return;const id=queue.shift();if(!id)return;busy=true;
 setTimeout(()=>{busy=false;if(!root)return;try{if(!thumbs[id]){if(!view)view=makeView(240,190);setPlant(view,id,3);view.holder.rotation.y=.6;view.r.render(view.s,view.c);thumbs[id]=view.r.domElement.toDataURL()}
  const im=root.querySelector('img[data-id="'+id+'"]');if(im)im.src=thumbs[id]}catch(e){console.warn('[tanaman] pratinjau',id,e)}pump()},16)}
const el=(tag,cls,text,parent)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e};
function css(){if(document.getElementById('mtp-css'))return;const s=el('style',null,null,document.head);s.id='mtp-css';s.textContent=`
#mtp-shop{position:fixed;inset:0;z-index:1500;background:rgba(12,26,18,.88);display:flex;align-items:center;justify-content:center;font:13px Segoe UI,Arial;color:#20321f}
#mtp-shop *{box-sizing:border-box}
#mtp-shop .mtp-box{width:min(1080px,96vw);height:min(92vh,820px);background:#f4f1e4;border-radius:18px;display:flex;flex-direction:column;overflow:hidden;position:relative}
#mtp-shop .mtp-top{padding:10px 14px;background:linear-gradient(120deg,#1f5a38,#3d8a4a);color:#fff;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#mtp-shop .mtp-top b{font-size:16px;flex:1;min-width:150px}
#mtp-shop input{border:0;border-radius:9px;padding:8px 11px;min-width:0;width:220px;font:inherit}
#mtp-shop button{border:0;border-radius:9px;padding:7px 11px;background:#2f7d46;color:#fff;cursor:pointer;font:600 12px Segoe UI,Arial}
#mtp-shop button:disabled{opacity:.4;cursor:default}
#mtp-shop .mtp-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;flex:none}
#mtp-shop .mtp-chips button{background:#dfe6cf;color:#2a4428;white-space:nowrap}
#mtp-shop .mtp-chips button.on{background:#1f5a38;color:#fff}
#mtp-shop .mtp-grid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));grid-auto-rows:max-content;gap:12px;padding:6px 12px 12px;min-height:0}
#mtp-shop .mtp-card{background:#fff;border-radius:14px;box-shadow:0 3px 10px #0002;display:flex;flex-direction:column;gap:4px;padding:9px;min-width:0}
#mtp-shop .mtp-card img{width:100%;aspect-ratio:240/190;border-radius:10px;background:radial-gradient(circle at 50% 35%,#eef8ff,#cfe2c0);cursor:pointer}
#mtp-shop .mtp-card strong{font-size:14px}
#mtp-shop .mtp-tag{font-size:11px;color:#5a7450}
#mtp-shop .mtp-price{font-weight:700;color:#b05a10;font-size:14px}
#mtp-shop .mtp-own{font-size:11px;color:#1f6a9a;font-weight:600}
#mtp-shop .mtp-bot{display:flex;gap:10px;align-items:center;justify-content:center;padding:8px;border-top:1px solid #0001}
#mtp-shop .mtp-msg{position:absolute;left:50%;bottom:56px;transform:translateX(-50%);background:#14321f;color:#fff;border-radius:20px;padding:8px 16px;display:none;white-space:nowrap;z-index:3}
#mtp-shop .mtp-det{position:absolute;inset:0;background:#f4f1e4f5;display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;overflow:auto;z-index:2}
#mtp-shop .mtp-det canvas{width:min(460px,88vw,70vh);aspect-ratio:1;flex:none;border-radius:16px;background:radial-gradient(circle at 50% 35%,#eef8ff,#c4dab2);touch-action:none;cursor:grab}
#mtp-shop .mtp-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}`}
const ids=()=>Object.keys(ctx.crop).filter(id=>info[id]&&(!cat||info[id].cat===cat)&&(!q||(ctx.crop[id][0]+' '+CATS[info[id].cat][0]).toLowerCase().includes(q)));
function say(t){const m=root.querySelector('.mtp-msg');m.textContent=t;m.style.display='block';clearTimeout(say.t);say.t=setTimeout(()=>m.style.display='none',2200)}
function buyBtn(id,parent,refresh){const c=ctx.crop[id],b=el('button',null,'🛒 Beli bibit',parent);b.onclick=()=>{if(ctx.buy(id)){say('✔ Bibit '+c[0]+' masuk ke tas');refresh()}else say('Uang tidak cukup ('+RP(c[2])+')')}}
function render(){const list=ids(),pages=Math.max(1,Math.ceil(list.length/PER));page=Math.max(0,Math.min(page,pages-1));
 root.querySelector('.mtp-money').textContent='💰 '+RP(ctx.money());
 root.querySelectorAll('.mtp-chips button').forEach(b=>b.className=b.dataset.c===cat?'on':'');
 const g=root.querySelector('.mtp-grid');g.textContent='';queue=[];
 for(const id of list.slice(page*PER,page*PER+PER)){const c=ctx.crop[id],n=info[id],k=el('div','mtp-card',null,g),im=el('img',null,null,k);im.dataset.id=id;im.alt=c[0];im.title='Putar pratinjau 3D';im.onclick=()=>detail(id);
  if(thumbs[id])im.src=thumbs[id];else queue.push(id);
  el('strong',null,c[0],k);el('span','mtp-tag',CATS[n.cat][1]+' '+CATS[n.cat][0]+' · tumbuh ±'+Math.ceil(c[4]/60)+' mnt · pH '+c[5]+'–'+c[6],k);el('span',null,n.desc,k);el('span','mtp-tag','Lahan: '+n.soil,k);
  el('span','mtp-price',RP(c[2])+' · panen '+(id==='jati'?1:3)+'× '+RP(c[3]),k);el('span','mtp-own','Bibit dimiliki: '+ctx.have('seed_'+id)+' · hasil: '+ctx.have('farm_'+id),k);
  const row=el('div','mtp-row',null,k),v=el('button',null,'🔍 3D',row);v.onclick=()=>detail(id);buyBtn(id,row,render)}
 if(!list.length)el('p',null,'Tidak ada tanaman yang cocok.',g);
 root.querySelector('.mtp-page').textContent='Hal '+(page+1)+' / '+pages+' · '+list.length+' tanaman';
 root.querySelector('.mtp-prev').disabled=!page;root.querySelector('.mtp-next').disabled=page>=pages-1;g.scrollTop=0;pump()}
function detail(id){closeDet();const c=ctx.crop[id],box=el('div','mtp-det',null,root.querySelector('.mtp-box'));
 el('strong',null,c[0]+' — geser untuk memutar',box);const v=makeView(460,460);box.appendChild(v.r.domElement);
 const st=el('div','mtp-row',null,box);['Bibit','Muda','Dewasa','Berbuah / berbunga'].forEach((t,i)=>{if(!S_[id]&&i<2)return;el('button',null,t,st).onclick=()=>setPlant(v,id,i)});
 const own=el('span','mtp-own',null,box),row=el('div','mtp-row',null,box),upd=()=>{own.textContent=RP(c[2])+' · dimiliki '+ctx.have('seed_'+id);root.querySelector('.mtp-money').textContent='💰 '+RP(ctx.money())};
 buyBtn(id,row,upd);el('button',null,'← Kembali',row).onclick=()=>{closeDet();render()};upd();setPlant(v,id,3);
 let drag=null,ry=.5;const cv=v.r.domElement;cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag!=null){ry+=(e.clientX-drag)*.012;drag=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>drag=null;
 const d=det={box,v,raf:0};(function loop(){if(det!==d)return;d.raf=requestAnimationFrame(loop);if(drag==null)ry+=.006;v.holder.rotation.y=ry;v.r.render(v.s,v.c)})()}
function free(v){if(!v)return;if(v.mesh&&v.own)v.mesh.geometry.dispose();v.soil.geometry.dispose();v.r.dispose();if(v.r.forceContextLoss)v.r.forceContextLoss()}
function closeDet(){if(!det)return;cancelAnimationFrame(det.raf);free(det.v);det.box.remove();det=null}
function close(){if(!root)return;closeDet();free(view);view=null;queue=[];root.remove();root=null}
function openShop(c){ctx=c;close();css();root=el('div',null,null,document.body);root.id='mtp-shop';
 const box=el('div','mtp-box',null,root),top=el('div','mtp-top',null,box);el('b',null,'🌱 Toko Tani — Katalog Bibit 3D',top);el('span','mtp-money',null,top);
 const inp=el('input',null,null,top);inp.placeholder='Cari tanaman…';inp.value=q;inp.oninput=()=>{q=inp.value.trim().toLowerCase();page=0;render()};el('button',null,'✖ Tutup',top).onclick=close;
 const chips=el('div','mtp-chips',null,box);for(const[k,t]of[['','Semua']].concat(Object.entries(CATS).map(([k,v])=>[k,v[1]+' '+v[0]]))){const b=el('button',null,t,chips);b.dataset.c=k;b.onclick=()=>{cat=k;page=0;render()}}
 el('div','mtp-grid',null,box);const bot=el('div','mtp-bot',null,box);el('button','mtp-prev','‹ Sebelumnya',bot).onclick=()=>{page--;render()};el('span','mtp-page',null,bot);el('button','mtp-next','Berikutnya ›',bot).onclick=()=>{page++;render()};
 el('div','mtp-msg',null,box);
 for(const ev of['keydown','keyup','keypress','wheel','mousedown','touchstart','pointerdown','click'])root.addEventListener(ev,e=>{if(ev==='keydown'&&e.code==='Escape'){det?(closeDet(),render()):close()}e.stopPropagation()});
 render()}
addEventListener('keydown',e=>{if(root&&e.code==='Escape')close()});
window.MT_PLANTS={crops,info,cats:CATS,has:id=>!!S_[id],geo:build,open:openShop,close,isOpen:()=>!!root};
})();
