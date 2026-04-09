// ─────────────────────────────────────────────────────────────────────────────
//  voter-dashboard.js — VoteBharat
//  Handles: location filter (cascading dropdowns), election listing, voting
//  India Hierarchy embedded as constant — no CORS issues with hierarchy service
// ─────────────────────────────────────────────────────────────────────────────

// ── Embedded India Hierarchy (State → PC/District → AC/Block) ────────────────
// Source: india_hierarchy_with_ids.json from india-hierarchy service
const INDIA_HIERARCHY = {"Andaman & Nicobar Islands":{"Andaman & Nicobar Islands":["ANDAMAN AND NICOBAR ISLANDS"]},"Andhra Pradesh":{"Amalapuram":["Amalapuram","Gannavaram(SC)","Kothapeta","Mandapeta","Mummidivaram","Ramachandrapuram","Razole"],"Anakapalle":["Anakapalle","Chodavaram","Madugula","Narsipatnam","Payakaraopet","Pendurthi","Yelamanchili"],"Ananthapur":["Anantapur Urban","Guntakal","Kalyandurg","Rayadurg","Singanamala (SC)","Tadpatri","Uravakonda"],"Araku":["Araku Valley","Kurupam","Paderu","Palakonda","Parvathipuram","Rampachodavaram","Salur"],"Bapatla":["Addanki","Bapatla","Chirala","Parchur","Repalle","Santhanuthalapadu (SC)","Vemuru (SC)"],"Chittoor":["Chandragiri","Chittoor","Gangadhara Nellore (SC)","Kuppam","Nagari","Palamaner","Puthalapattu (SC)"],"Eluru":["Chintalapudi","Denduluru","Eluru","Kaikalur","Nuzvid","Polavaram","Ungutur"],"Guntur":["Guntur East","Guntur West","Mangalagiri","Ponnur","Prathipadu (SC)","Tadikonda (SC)","Tenali"],"Hindupur":["Dharmavaram","Hindupur","Kadiri","Madakasira (SC)","Penukonda","Puttaparthi","Raptadu"],"Kadapa":["Badvel","Jammalamadugu","Kadapa","Kamalapuram","Mydukur","Proddatur","Pulivendla"],"Kakinada":["Jaggampeta","Kakinada City","Kakinada Rural","Peddapuram","Pithapuram","Prathipadu","Tuni"],"Kurnoolu":["Adoni","Alur","Kodumur (SC)","Kurnool","Mantralayam","Pattikonda","Yemmiganur"],"Machilipatnam":["Avanigadda","Gannavaram","Gudivada","Machilipatnam","Pamarru (SC)","Pedana","Penamaluru"],"Nandyal":["Allagadda","Banaganapalle","Dhone","Nandikotkur (SC)","Nandyal","Panyam","Srisailam"],"Narsapuram":["Achanta","Bhimavaram","Narasapuram","Palacole","Tadepalligudem","Tanuku","Undi"],"Narsaraopet":["Chilakaluripet","Gurajala","Macherla","Narasaraopet","Pedakurapadu","Sattenapalle","Vinukonda"],"Nellore":["Atmakur","Kandukur","Kavali","Kovur","Nellore City","Nellore Rural","Udayagiri"],"Ongole":["Darsi","Giddalur","Kanigiri","Kondapi (SC)","Markapuram","Ongole","Yerragondapalem (SC)"],"Rajahmundry":["Anaparthy","Gopalapuram","Kovvur","Nidadavole","Rajahmundry City","Rajahmundry Rural","Rajanagaram"],"Rajampet":["Kodur (SC)","Madanapalle","Pileru","Punganur","Rajampet","Rayachoti","Thamballapalle"],"Srikakulam":["Amadalavalasa","Ichchapuram","Narasannapeta","Palasa","Pathapatnam","Srikakulam","Tekkali"],"Thirupathi":["Gudur","Sarvepalli","Satyavedu","Srikalahasti","Sullurpeta","Tirupati","Venkatagiri"],"Vijayawada":["Jaggayyapeta","Mylavaram","Nandigama (SC)","Tiruvuru (SC)","Vijayawada Central","Vijayawada East","Vijayawada West"],"Visakhapatnam":["Bhimili","Gajuwaka","Srungavarapukota","Visakhapatnam East","Visakhapatnam North","Visakhapatnam South","Visakhapatnam West"],"Vizianagaram":["Bobbili","Cheepurupalle","Etcherla","Gajapathinagaram","Nellimarla","Rajam","Vizianagaram"]},"Arunachal Pradesh":{"Arunachal East":["Anini","Bordumsa-Diyun","Borduria-Bogapani","Changlang(North)","Changlang(South)","Chowkham","Dambuk","Hayuliang","Kanubari","Khonsa (West)","Khonsa(East)","Lekang","Longding-Pumao","Mariyang","Mebo","Miao","Nampong","Namsai","Namsang","Nari Koyu(ST)","Pangin","Pasighat(East)","Pasighat(West)","Pongchau-Wakka","Roing","Tezu","Tuting-Yingkiong"],"Arunachal West":["Along (East)","Along (West)","Bameng","Basar","Bomdila","Chyangtajo","Daporijo","Dirang","Doimukh","Dumporijo","Itanagar","Kalaktang","Koloriang","Likabali(ST)","Liromoba","Lumla","Mechuka","Mukto","Nacho","Nyapin","Pakke-Kessang","Palin","Raga","Rumgong","Sagalee","Seppa (East)","Seppa (West)","Tali","Taliha","Tawang","Thrizino-Buragaon","Yachuli","Ziro-Hapoli"]},"Assam":{"Barpeta":["Abhayapuri","Bajali","Barkhetri","Barpeta","Bhowanipur-Sorbhog","Bongaigaon","Hajo-Sualkuchi","Nalbari","Pakabetbari","Tihu"],"Darrang-Udalguri":["Bhergaon","Dalgaon","Goreswar","Kamalpur","Mangaldai","Mazbat","Rangia","Sipajhar","Tamulpur","Tangla","Udalguri"],"Dhubri":["Bilasipara","Birsing-Jarua","Chenga","Dhubri","Gauripur","Goalpara East","Golakganj","Jaleswar","Mandia","Mankachar","Srijangram"],"Dibrugarh":["Chabua-Lahowal","Dibrugarh","Digboi","Duliajan","Khowang","Makum","Margherita","Naharkatia","Tingkhong","Tinsukia"],"Diphu":["Amri","Bokajan","Diphu","Haflong","Howraghat","Rongkhang"],"Guwahati":["Boko-Chaygaon","Chamaria","Dimoria","Dispur","Dudhnoi","Goalpara West","Guwahati Central","Jalukbari","New Guwahati","Palasbari"],"Jorhat":["Demow","Jorhat","Mahmora","Majuli","Mariani","Nazira","Sibsagar","Sonari","Teok","Titabor"],"Karimganj":["Algapur-Katlicherra","Hailakandi","Karimganj North","Karimganj South","Patharkandi","Ram Krishna Nagar"],"Kaziranga":["Barhampur","Binnakandi","Bokakhat","Dergaon","Golaghat","Hojai","Kaliabor","Khumtai","Lumding","Sarupathar"],"Kokrajhar":["Baksa","Baokhungri","Bijni","Dotma","Gossaigaon","Kokrajhar","Manas","Parbatjhora","Sidli Chirang"],"Lakhimpur":["Dhakuakhana","Dhemaji","Doomdooma","Jonai","Lakhimpur","Nowboicha","Rongonadi","Sadiya","Sissiborgaon"],"Nagaon":["Dhing","Jagiroad","Laharighat","Morigaon","Nagaon-Batadraba","Raha","Rupahihat","Samaguri"],"Silchar":["Borkhola","Dholai","Katigorah","Lakhipur","Silchar","Sonai","Udharbond"],"Sonitpur":["Barchalla","Behali","Bihpuria","Biswanath","Dhekiajuli","Gohpur","Naduar","Rangapara","Tezpur"]},"Bihar":{"Araria":["Araria","Forbesganj","Jokihat","Narpatganj","Raniganj","Sikti"],"Arrah":["Agiaon","Arrah","Barhara","Jagdishpur","Sandesh","Shahpur","Tarari"],"Aurangabad":["Aurangabad","Gurua","Imamganj","Kutumba","Rafiganj","Tikari"],"Banka":["Amarpur","Banka","Belhar","Dhauraiya","Katoria","Sultanganj"],"Begusarai":["Bachhwara","Bakhri","Begusarai","Cheria Bariarpur","Matihani","Sahebpur Kamal","Teghra"],"Bhagalpur":["Bhagalpur","Bihpur","Gopalpur","Kahalgaon","Nathnagar","Pirpainti"],"Buxar":["Brahampur","Buxar","Dinara","Dumraon","Rajpur","Ramgarh"],"Darbhanga":["Alinagar","Bahadurpur","Benipur","Darbhanga","Darbhanga Rural","Gaura Bauram"],"Gaya":["Barachatti","Belaganj","Bodh Gaya","Gaya Town","Sherghati","Wazirganj"],"Gopalganj":["Baikunthpur","Barauli","Bhorey","Gopalganj","Hathua","Kuchaikote"],"Hajipur":["Hajipur","Lalganj","Mahnar","Mahua","Raghopur","Rajapakar"],"Jahanabad":["Arwal","Atri","Ghosi","Jehanabad","Kurtha","Makhdumpur"],"Jamui":["Chakai","Jamui","Jhajha","Sheikhpura","Sikandra","Tarapur"],"Jhanjharpur":["Babubarhi","Jhanjharpur","Khajauli","Laukaha","Phulparas","Rajnagar"],"Karakat":["Dehri","Goh","Karakat","Nabinagar","Nokha","Obra"],"Katihar":["Balrampur","Barari","Kadwa","Katihar","Manihari","Pranpur"],"Khagaria":["Alauli","Beldaur","Hasanpur","Khagaria","Parbatta","Simri Bakhtiarpur"],"Kishanganj":["Amour","Bahadurganj","Baisi","Kishanganj","Kochadhaman","Thakurganj"],"Madhepura":["Alamnagar","Bihariganj","Madhepura","Mahishi","Saharsa","Sonbarsha"],"Madhubani":["Benipatti","Bisfi","Harlakhi","Jale","Keoti","Madhubani"],"Maharajganj":["Baniapur","Ekma","Goriakothi","Maharajganj","Manjhi","Taraiya"],"Munger":["Barh","Jamalpur","Lakhisarai","Mokama","Munger","Surajgarha"],"Muzaffarpur":["Aurai","Bochaha","Gaighat","Kurhani","Muzaffarpur","Sakra"],"Nalanda":["Asthawan","Biharsharif","Harnaut","Hilsa","Islampur","Nalanda","Rajgir"],"Nawada":["Barbigha","Gobindpur","Hisua","Nawada","Rajauli","Warsaliganj"],"Paschim Champaran":["Bettiah","Chanpatia","Narkatia","Nautan","Raxaul","Sugauli"],"Patliputra":["Bikram","Danapur","Maner","Masaurhi","Paliganj","Phulwari"],"Patna Sahib":["Bakhtiarpur","Bankipur","Digha","Fatuha","Kumhrar","Patna Sahib"],"Purnia":["Banmankhi","Dhamdaha","Kasba","Korha","Purnia","Rupauli"],"Purvi Champaran":["Govindganj","Harsidhi","Kalyanpur","Kesaria","Motihari","Pipra"],"Samastipur":["Hayaghat","Kalyanpur","Kusheshwar Asthan","Rosera","Samastipur","Warisnagar"],"Saran":["Amnour","Chapra","Garkha","Marhaura","Parsa","Sonepur"],"Sasaram":["Bhabua","Chainpur","Chenari","Kargahar","Mohania","Sasaram"],"Sheohar":["Belsand","Chiraiya","Dhaka","Madhuban","Riga","Sheohar"],"Sitamarhi":["Bajpatti","Bathnaha","Parihar","Runnisaidpur","Sitamarhi","Sursand"],"Siwan":["Barharia","Darauli","Daraundha","Raghunathpur","Siwan","Ziradei"],"Supaul":["Chhatapur","Nirmali","Pipra","Singheshwar","Supaul","Triveniganj"],"Ujiarpur":["Bibhutipur","Mohiuddinnagar","Morwa","Patepur","Sarairanjan","Ujiarpur"],"Vaishali":["Baruraj","Kanti","Minapur","Paroo","Sahebganj","Vaishali"],"Valmiki Nagar":["Bagaha","Lauriya","Narkatiaganj","Ramnagar","Sikta","Valmikinagar"]},"Chandigarh":{"Chandigarh":["Chandigarh"]},"Chhattisgarh":{"BASTAR":["Bastar","Bijapur","Chitrakoat","Dantewada","Jagdalpur","Kondagaon","Konta","Narainpur"],"BILASPUR":["Beltara","Bilaspur","Bilha","Kota","Lormi","Masturi","Mungeli","Takhatpur"],"DURG":["Ahiwara","Bemetara","Bhilai Nagar","Durg City","Durg Rural","Navagarh","Patan","Saja","Vaishali Nagar"],"JANJGIR-CHAMPA":["Akaltara","Bilaigarh","Chandrapur","Jaijepur","Janjgir - Champa","Kasdol","Pamgarh","Sakti"],"KANKER":["Antagarh","Bhanupratappur","Dondilohara","Gunderdehi","Kanker","Keshkal","Sanjari Balod","Sihawa"],"KORBA":["Baikunthpur","Bharatpur - Sonhat","Katghora","Korba","Manendragarh","Marwahi","Pali - Tanakhar","Rampur"],"MAHASAMUND":["Basna","Bindranavagarh","Dhamtari","Khallari","Kurud","Mahasamund","Rajim","Saraipali"],"RAIGARH":["Dharamjaigarh","Jashpur","Kharsia","Kunkuri","Lailunga","Patalgaon","Raigarh","Sarangarh"],"RAIPUR":["Abhanpur","Arang","Baloda Bazar","Bhatapara","Dharsiwa","Raipur City North","Raipur City South","Raipur City West","Raipur Rural"],"RAJNANDGAON":["Dongargaon","Dongargarh","Kawardha","Khairagarh","Khujji","Mohal - Manpur","Pandaria","Rajnandgaon"],"SURGUJA":["Ambikapur","Bhatgaon","Lundra","Pratappur","Premnagar","Ramanujganj","Samri","Sitapur"]},"Dadra & Nagar Haveli and Daman & Diu":{"Dadar & Nagar Haveli":["DADRA & NAGAR HAVELI"],"Daman & Diu":["DAMAN","DIU"]},"Goa":{"North Goa":["Aldona","Bicholim","Calangute","Cumbarjua","Maem","Mandrem","Mapusa","Panaji","Pernem","Poriem","Porvorim","Priol","Saligao","Sanquelim","Siolim","St. Andre","St.Cruz","Taleigao","Tivim","Valpoi"],"South Goa":["Benaulim","Canacona","Cortalim","Cuncolim","Curchorem","Curtorim","Dabolim","Fatorda","Marcaim","Margao","Mormugao","Navelim","Nuvem","Ponda","Quepem","Sanguem","Sanvordem","Siroda","Vasco-Da-Gama","Velim"]},"Gujarat":{"Ahmedabad East":["Bapunagar","Dahegam","Gandhinagar South","Naroda","Nikol","Thakkarbapa Nagar","Vatva"],"Ahmedabad West":["Amraiwadi","Asarwa","Danilimda","Dariapur","Ellisbridge","Jamalpur - Khadia","Maninagar"],"Amreli":["Amreli","Dhari","Gariadhar","Lathi","Mahuva","Rajula","Savarkundla"],"Anand":["Anand","Anklav","Borsad","Khambhat","Petlad","Sojitra","Umreth"],"Banaskantha":["Danta","Deesa","Deodar","Dhanera","Palanpur","Tharad","Vav"],"Bardoli":["Bardoli","Kamrej","Mahuva","Mandvi","Mangrol","Nizar","Vyara"],"Bharuch":["Ankleshwar","Bharuch","Dediapada","Jambusar","Jhagadia","Karjan","Vagra"],"Bhavnagar":["Bhavnagar East","Bhavnagar Rural","Bhavnagar West","Botad","Gadhada","Palitana","Talaja"],"Chhota Udaipur":["Chhota Udaipur","Dabhoi","Halol","Jetpur","Nandod","Padra","Sankheda"],"Dahod":["Dahod","Devgadhbaria","Fatepura","Garbada","Jhalod","Limkheda","Santrampur"],"Gandhinagar":["Gandhinagar North","Ghatlodia","Kalol","Naranpura","Sabarmati","Sanand","Vejalpur"],"Jamnagar":["Dwarka","Jamjodhpur","Jamnagar North","Jamnagar Rural","Jamnagar South","Kalavad","Khambhalia"],"Junagadh":["Junagadh","Kodinar","Mangrol","Somnath","Talala","Una","Visavadar"],"Kachchh":["Abdasa","Anjar","Bhuj","Gandhidham","Mandvi","Morbi","Rapar"],"Kheda":["Daskroi","Dholka","Kapadvanj","Mahudha","Matar","Mehmedabad","Nadiad"],"Mahesana":["Becharaji","Kadi","Mahesana","Mansa","Unjha","Vijapur","Visnagar"],"Navsari":["Choryasi","Gandevi","Jalalpore","Limbayat","Majura","Navsari","Udhna"],"Panchmahal":["Balasinor","Godhra","Kalol","Lunawada","Morva Hadaf","Shehra","Thasra"],"Patan":["Chanasma","Kankrej","Kheralu","Patan","Radhanpur","Sidhpur","Vadgam"],"Porbandar":["Dhoraji","Gondal","Jetpur","Keshod","Kutiyana","Manavadar","Porbandar"],"Rajkot":["Jasdan","Rajkot East","Rajkot Rural","Rajkot South","Rajkot West","Tankara","Wankaner"],"Sabarkantha":["Bayad","Bhiloda","Himatnagar","Idar","Khedbrahma","Modasa","Prantij"],"Surendranagar":["Chotila","Dasada","Dhandhuka","Dhrangadhra","Limbdi","Viramgam","Wadhwan"],"Vadodara":["Akota","Manjalpur","Raopura","Savli","Sayajigunj","Vadodara City","Vaghodia"],"Valsad":["Dangs","Dharampur","Kaprada","Pardi","Umbergaon","Valsad","Vansda"]},"Haryana":{"AMBALA":["AMBALA CANTT.","AMBALA CITY","JAGADHRI","KALKA","MULANA","NARAINGARH","PANCHKULA","SADHAURA","YAMUNANAGAR"],"BHIWANI-MAHENDRAGARH":["ATELI","BADHRA","BHIWANI","DADRI","LOHARU","MAHENDRAGARH","NANGAL CHAUDHRY","NARNAUL","TOSHAM"],"FARIDABAD":["BADKHAL","BALLABHGARH","FARIDABAD","FARIDABAD NIT","HATHIN","HODAL","PALWAL","PRITHLA","TIGAON"],"GURGAON":["BADSHAHPUR","BAWAL","FEROZEPUR JHIRKA","GURGAON","NUH","PATAUDI","PUNAHANA","REWARI","SOHNA"],"HISAR":["ADAMPUR","BARWALA","BAWANI KHERA","HANSI","HISAR","NALWA","NARNAUND","UCHANA KALAN","UKLANA"],"KARNAL":["ASSANDH","GHARAUNDA","INDRI","ISRANA","KARNAL","NILOKHERI","PANIPAT CITY","PANIPAT RURAL","SAMALKHA"],"KURUKSHETRA":["GUHLA","KAITHAL","KALAYAT","LADWA","PEHOWA","PUNDRI","RADAUR","SHAHBAD","THANESAR"],"ROHTAK":["BADLI","BAHADURGARH","BERI","GARHI SAMPLA-KILOI","JHAJJAR","KALANAUR","KOSLI","MEHAM","ROHTAK"],"SIRSA":["DABWALI","ELLENABAD","FATEHABAD","KALAWALI","NARWANA","RANIA","RATIA","SIRSA","TOHANA"],"SONIPAT":["BARODA","GANAUR","GOHANA","JIND","JULANA","KHARKHAUDA","RAI","SAFIDON","SONIPAT"]},"Himachal Pradesh":{"HAMIRPUR":["BARSAR","BHORANJ","BILASPUR","CHINTPURNI","DEHRA","DHARAMPUR","GAGRET","GHUMARWIN","HAMIRPUR","HAROLI","JASWAN-PRAGPUR","JHANDUTTA","KUTLEHAR","NADAUN","SRI NAINA DEVIJI","SUJANPUR","UNA"],"KANGRA":["BAIJNATH","BHATTIYAT","CHAMBA","CHURAH","DALHOUSIE","DHARAMSHALA","FATEHPUR","INDORA","JAISINGHPUR","JAWALAMUKHI","JAWALI","KANGRA","NAGROTA","NURPUR","PALAMPUR","SHAHPUR","SULAH"],"MANDI":["ANNI","BALH","BANJAR","BHARMOUR","DARANG","JOGINDERNAGAR","KARSOG","KINNAUR","KULLU","LAHAUL & SPITI","MANALI","MANDI","NACHAN","RAMPUR","SARKAGHAT","SERAJ","SUNDERNAGAR"],"SHIMLA":["ARKI","CHOPAL","DOON","JUBBAL-KOTKHAI","KASAULI","KASUMPTI","NAHAN","NALAGARH","PACHHAD","PAONTA SAHIB","ROHRU","SHILLAI","SHIMLA","SHIMLA RURAL","SOLAN","SRI RENUKAJI","THEOG"]},"Jammu and Kashmir":{"ANANTNAG-RAJOURI":["ANANTNAG","ANANTNAG WEST","BUDHAL(ST)","D.H.PORA","DEVSAR","DOORU","KOKERNAG(ST)","KULGAM","MENDHAR(ST)","NOWSHERA","PAHALGAM","POONCH HAVELI","RAJOURI(ST)","SHANGUS-ANANTNAG EAST","SPS_1 ANANTNAG","SPS_2 ANANTNAG","SPS_3 ANANTNAG","SRIGUFWARA-BIJBEHARA","SURANKOTE(ST)","THANNAMANDI(ST)","ZAINAPORA"],"BARAMULLA":["BANDIPORA","BARAMULLA","BEERWAH","BUDGAM","GULMARG","GUREZ(ST)","HANDWARA","KARNAH","KUPWARA","LANGATE","LOLAB","PATTAN","RAFIABAD","SONAWARI","SOPORE","SPS_1 BARAMULLA","SPS_2 BARAMULLA","SPS_3 BARAMULLA","TREHGAM","URI","WAGOORA-KREERI"],"JAMMU":["AKHNOOR(SC)","BAHU","BISHNAH(SC)","CHHAMB","GULABGARH(ST)","JAMMU EAST","JAMMU NORTH","JAMMU WEST","KALAKOTE-SUNDERBANI","MARH(SC)","NAGROTA","R.S. PURA-JAMMU SOUTH","RAMGARH(SC)","REASI","SAMBA","SHRI MATA VAISHNO DEVI","SUCHETGARH(SC)","VIJAYPUR"],"SRINAGAR":["CENTRAL SHALTENG","CHADOORA","CHAH-I-SHARIEF","CHANNAPORA","EIDGAH","GANDERBAL","HABBAKADAL","HAZRATBAL","KANGAN(ST)","KHANSAHIB","KHANYAR","LAL CHOWK","PAMPORE","PULWAMA","RAJPORA","SHOPIAN","SPS_1 SRINAGAR","SPS_2 SRINAGAR","SPS_3 SRINAGAR","TRAL","ZADIBAL"],"UDHAMPUR":["BANI","BANIHAL","BASOHLI","BHADARWAH","BILLAWAR","CHENANI","DODA","DODA WEST","HIRANAGAR","INDERWAL","JASROTA","KATHUA(SC)","KISHTWAR","PADDER-NAGSENI","RAMBAN","RAMNAGAR(SC)","UDHAMPUR EAST","UDHAMPUR WEST"]},"Jharkhand":{"Chatra":["Chatra","Latehar","Manika","Panki","Simaria"],"Dhanbad":["Bokaro","Chandankiyari","Dhanbad","Jharia","Nirsa","Sindri"],"Dumka":["Dumka","Jama","Jamtara","Nala","Sarath","Sikaripara"],"Giridih":["Baghmara","Bermo","Dumri","Giridih","Gomia","Tundi"],"Godda":["Deoghar","Godda","Jarmundi","Madhupur","Mahagama","Poreyahat"],"Hazaribagh":["Barhi","Barkagaon","Hazaribagh","Mandu","Ramgarh"],"Jamshedpur":["Baharagora","Ghatsila","Jamshedpur East","Jamshedpur West","Jugsalai","Potka"],"Khunti":["Kharsawan","Khunti","Kolebira","Simdega","Tamar","Torpa"],"Kodarma":["Bagodar","Barkatha","Dhanwar","Gandey","Jamua","Kodarma"],"Lohardaga":["Bishunpur","Gumla","Lohardaga","Mandar","Sisai"],"Palamu":["Bhawanathpur","Bishrampur","Chhatarpur","Daltonganj","Garhwa","Hussainabad"],"Rajmahal":["Barhait","Borio","Litipara","Maheshpur","Pakaur","Rajmahal"],"Ranchi":["Hatia","Ichagarh","Kanke","Khijri","Ranchi","Silli"],"Singhbhum":["Chaibasa","Chakradharpur","Jaganathpur","Majhgaon","Manoharpur","Seraikella"]},"Karnataka":{"Bagalkot":["Badami","Bagalkot","Bilgi","Hungund","Jamkhandi","Mudhol","Nargund","Terdal"],"Bangalore North":["Byatarayanapura","Dasarahalli","Hebbal","K.R. Pura","Mahalakshmi Layout","Malleshwaram","Pulakeshinagar","Yeshwanthapura"],"Bangalore Rural":["Anekal","Bangalore South","Channapatna","Kanakapura","Kunigal","Magadi","Rajarajeshwarinagar","Ramanagaram"],"Bangalore South":["B.T.M Layout","Basavanagudi","Bommanahalli","Chickpet","Govindarajanagar","Jayanagar","Padmanabanagar","Vijayanagar"],"Bangalore central":["C.V. RamannNagar","Chamrajapet","Gandhinagar","Mahadevapura","Rajajinagar","Sarvagnanagar","Shantinagar","Shivajinagar"],"Belgaum":["Arabhavi","Bailahongal","Belgaum Dakshin","Belgaum Rural","Belgaum Uttar","Gokak","Ramdurg","Saundatti Yellamma"],"Bellary":["Bellary","Bellary City","Hadagali","Hagaribommanahalli","Kampli","Kudligi","Sandur","Vijayanagara"],"Bidar":["Aland","Aurad","Basavakalyan","Bhalki","Bidar","Bidar South","Chincholi","Humnabad"],"Bijapur":["Babaleshwar","Basavana Bagevadi","Bijapur City","Devara Hippargi","Indi","Muddebihal","Nagthan","Sindgi"],"Chamarajanagar":["Chamarajanagar","Gundlupet","Hanur","Heggadadevankote","Kollegal","Nanjangud","T. Narasipur","Varuna"],"Chikkballapur":["Bagepalli","Chikkaballapur","Devanahalli","Doddaballapur","Gauribidanur","Hosakote","Nelamangala","Yelahanka"],"Chikkodi":["Athani","Chikkodi-Sadalga","Hukkeri","Kagwad","Kudachi","Nippani","Raybag","Yemkanamardi"],"Chitradurga":["Challakere","Chitradurga","Hiriyur","Holalkere","Hosadurga","Molakalmuru","Pavagada","Sira"],"Dakshina Kannada":["Bantwal","Belthangady","Mangalore","Mangalore City North","Mangalore City South","Moodabidri","Puttur","Sullia"],"Davanagere":["Channagiri","Davanagere North","Davanagere South","Harapanahalli","Harihar","Honnali","Jagalur","Mayakonda"],"Dharwad":["Dharwad","Hubli-Dharwad-Central","Hubli-Dharwad-East","Hubli-Dharwad-West","Kalaghatgi","Kundgol","Navalgund","Shiggaon"],"Gulbarga":["Afzalpur","Chittapur","Gulbarga Dakshin","Gulbarga Rural","Gulbarga Uttar","Gurmitkal","Jevargi","Sedam"],"Hassan":["Arakalgud","Arsikere","Belur","Hassan","Holenarasipur","Kadur","Sakaleshpur","Shravanabelagola"],"Haveri":["Byadgi","Gadag","Hangal","Haveri","Hirekerur","Ranebennur","Ron","Shirahatti"],"Kolar":["Bangarapet","Chintamani","Kolar","Kolar Gold Field","Malur","Mulbagal","Sidlaghatta","Srinivasapur"],"Koppal":["Gangavathi","Kanakagiri","Koppal","Kushtagi","Maski","Sindhanur","Siraguppa","Yelburga"],"Mandya":["Krishnarajanagara","Krishnarajpet","Maddur","Malavalli","Mandya","Melukote","Nagamangala","Shrirangapattana"],"Mysore":["Chamaraja","Chamundeshwari","Hunsur","Krishnaraja","Madikeri","Narasimharaja","Piriyapatna","Virajpet"],"Raichur":["Devadurga","Lingsugur","Manvi","Raichur","Raichur Rural","Shahapur","Shorapur","Yadgir"],"Shimoga":["Baindur","Bhadravathi","Sagar","Shikaripura","Shimoga","Shimoga Rural","Sorab","Tirthahalli"],"Tumkur":["Chikknayakanhalli","Gubbi","Koratagere","Madhugiri","Tiptur","Tumkur City","Tumkur Rural","Turuvekere"],"Udupi Chikmagalur":["Chickamagalur","Karkala","Kaup","Kundapur","Mudigere","Sringeri","Tarikere","Udupi"],"Uttara Kannada":["Bhatkal","Haliyal","Karwar","Khanapur","Kittur","Kumta","Sirsi","Yellapur"]},"Kerala":{"Alappuzha":["ALAPPUZHA","AMBALAPUZHA","AROOR","CHERTHALA","HARIPAD","KARUNAGAPPALLY","KAYAMKULAM"],"Alathur":["ALATHUR","CHELAKKARA","CHITTUR","KUNNAMKULAM","NENMARA","TARUR","WADAKKANCHERY"],"Attingal":["ARUVIKKARA","ATTINGAL","CHIRAYINKEEZHU","KATTAKKADA","NEDUMANGAD","VAMANAPURAM","VARKALA"],"Chalakudy":["ALUVA","ANGAMALY","CHALAKKUDY","KAIPAMANGALAM","KODUNGALLUR","KUNNATHUNAD","PERUMBAVOOR"],"Ernakulam":["ERANAKULAM","KALAMASSERY","KOCHI","PARAVUR","THRIKKAKARA","THRIPUNITHURA","VYPEN"],"Idukki":["DEVIKULAM","IDUKKI","KOTHAMANGALAM","MUVATTUPUZHA","PEERUMADE","THODUPUZHA","UDUMBANCHOLA"],"Kannur":["AZHIKODE","DHARMADAM","IRIKKUR","KANNUR","MATTANNUR","PERAVOOR","TALIPARAMBA"],"Kasaragod":["KALLIASSERI","KANHANGAD","KASARAGOD","MANJESHWAR","PAYYANNUR","TRIKARIPUR","UDMA"],"Kollam":["CHADAYAMANGALAM","CHATHANNUR","CHAVARA","ERAVIPURAM","KOLLAM","KUNDARA","PUNALUR"],"Kottayam":["ETTUMANOOR","KADUTHURUTHY","KOTTAYAM","PALA","PIRAVOM","PUTHUPPALLY","VAIKOM"],"Kozhikode":["BALUSSERI","BEYPORE","ELATHUR","KODUVALLY","KOZHIKODE NORTH","KOZHIKODE SOUTH","KUNNAMANGALAM"],"Malappuram":["KONDOTTY","MALAPPURAM","MANJERI","MANKADA","PERINTHALMANNA","VALLIKKUNNU","VENGARA"],"Mavelikkara":["CHANGANASSERY","CHENGANNUR","KOTTARAKKARA","KUNNATHUR","KUTTANAD","MAVELIKARA","PATHANAPURAM"],"Palakkad":["KONGAD","MALAMPUZHA","MANNARKAD","OTTAPALAM","PALAKKAD","PATTAMBI","SHORNUR"],"Pathanamthitta":["ADOOR","ARANMULA","KANJIRAPPALLY","KONNI","POONJAR","RANNI","THIRUVALLA"],"Ponnani":["KOTTAKKAL","PONNANI","TANUR","THAVANUR","THRITHALA","TIRUR","TIRURANGADI"],"Thiruvananthapuram":["KAZHAKKOOTTAM","KOVALAM","NEMOM","NEYYATTINKARA","PARASSALA","THIRUVANANTHAPURAM","VATTIYOORKAVU"],"Thrissur":["GURUVAYOOR","IRINJALAKKUDA","MANALUR","NATTIKA","OLLUR","PUTHUKKAD","THRISSUR"],"Vadakara":["KUTHUPARAMBA","KUTTIADI","NADAPURAM","PERAMBRA","QUILANDY","THALASSERY","VADAKARA"],"Wayanad":["ERANAD","KALPETTA","MANANTHAVADY","NILAMBUR","SULTHANBATHERY","THIRUVAMBADY","WANDOOR"]},"Ladakh":{"Ladakh":["Kargil","Leh"]},"Lakshadweep":{"Lakshadweep":["Lakshadweep"]},"Madhya Pradesh":{"BALAGHAT":["BAIHAR","BALAGHAT","BARGHAT","KATANGI","LANJI","PARASWADA","SEONI","WARASEONI"],"BETUL":["AMLA","BETUL","BHAINSDEHI","GHODADONGRI","HARDA","HARSUD","MULTAI","TIMARNI"],"BHIND":["ATER","BHANDER","BHIND","DATIA","GOHAD","LAHAR","MEHGAON","SEONDHA"],"BHOPAL":["BERASIA","BHOPAL DAKSHINA-PASHCHIM","BHOPAL MADHYA","BHOPAL UTTAR","GOVINDPURA","HUZUR","NARELA","Sehore"],"CHHINDWARA":["AMARWARA","CHHINDWARA","CHURAI","JUNNARDEO","PANDHURNA","PARASIYA","SAUSAR"],"DAMOH":["BANDA","DAMOH","DEORI","HATA","JABERA","MALHARA","PATHARIYA","REHLI"],"DEWAS":["AGAR","ASHTA","DEWAS","HATPIPLIYA","KALAPIPAL","SHAJAPUR","SHUJALPUR","SONKATCH"],"DHAR":["BADNAWAR","DHAR","DHARAMPURI","DR.AMBEDKAR NAGAR -Mhow","Gandhwani","KUKSHI","MANAWAR","SARDARPUR"],"GUNA":["ASHOK NAGAR","BAMORI","CHANDERI","GUNA","KOLARAS","MUNGAOLI","PICHHORE","SHIVPURI"],"GWALIOR":["BHITARWAR","DABRA","GWALIOR","GWALIOR EAST","GWALIOR RURAL","GWALIOR SOUTH","KARERA","POHARI"],"HOSHANGABAD":["GADARWARA","HOSHANGABAD","NARSINGPUR","PIPARIYA","SEONI MALWA","SOHAGPUR","TENDUKHEDA","UDAIPURA"],"INDORE":["DEPALPUR","INDORE-1","INDORE-2","INDORE-3","INDORE-4","INDORE-5","RAU","SANWER"],"JABALPUR":["BARGI","JABALPUR CANTT","JABALPUR EAST","JABALPUR NORTH","JABALPUR WEST","PANAGAR","PATAN","SIHORA"],"KHAJURAHO":["BAHORIBAND","CHANDLA","GUNNAOR","MUDWARA","PANNA","PAWAI","RAJNAGAR","VIJAYRAGHAVGARH"],"KHANDWA":["BADWAHA","BAGLI","BHIKANGAON","BURHANPUR","KHANDWA","MANDHATA","NEPANAGAR","PANDHANA"],"KHARGONE":["BARWANI","BHAGWANPURA","KASRAWAD","KHARGONE","MAHESHWAR","PANSEMAL","RAJPUR","SENDHWA"],"MANDLA":["BICHHIYA","DINDORI","GOTEGAON","KEOLARI","LAKHNADON","MANDLA","NIWAS","SHAHPURA"],"MANDSOUR":["GAROTH","JAORA","JAWAD","MALHARGARH","MANASA","MANDSOUR","NEEMUCH","SUWASRA"],"MORENA":["AMBAH","DIMANI","JAURA","MORENA","SABALAGADH","SHEOPUR","SUMAOLI","VIJAYPUR"],"RAJGARH":["BIAORA","CHACHODA","KHILCHIPUR","NARSINGHGARH","RAGHOGADH","RAJGARH","SARANGPUR","SUSNER"],"RATLAM":["ALIRAJPUR","JHABUA","JOBAT","PETLAWAD","RATLAM CITY","RATLAM RURAL","SAILANA","THANDLA"],"REWA":["DEOTALAB","GURH","MANGAWAN","MAUGANJ","REWA","SEMARIYA","SIRMOUR","TEONTHAR"],"SAGAR":["BINA","KHURAI","KURWAI","NARYAWALI","SAGAR","SHAMSHABAD","SIRONJ","SURKHI"],"SATNA":["AMARPATAN","CHITRAKOOT","MAIHAR","NAGOD","RAIGAON","RAMPUR BAGHELAN","SATNA"],"SHAHDOL":["ANUPPUR","BADWARA","BANDHAVGARH","JAISINGHNAGAR","JAITPUR","KOTAMA","MANPUR","PUSPRAJGARH"],"SIDHI":["BEOHARI","CHITARANGI","CHURHAT","DEOSAR","DHOUHANI","SIDHI","SIHAWAL","SINGARAULI"],"TIKAMGARH":["BIJAWAR","CHHATARPUR","JATARA","KHARGAPUR","MAHARAJPUR","NIWARI","PRITHVIPUR","TIKAMGARH"],"UJJAIN":["ALOT","BADNAGAR","GHATIYA","MAHIDPUR","NAGADA - KHACHAROD","TARANA","UJJAIN NORTH","UJJAIN SOUTH"],"VIDISHA":["BASODA","BHOJPUR","BUDHNI","ICHHAWAR","KHATEGAON","SANCHI","SILWANI","VIDISHA"]},"Maharashtra":{"Ahmednagar":["AhmednagarCity","KarjatJamkhed","Parner","Rahuri","Shevgaon","Shrigonda"],"Akola":["AkolaEast","AkolaWest","Akot","Balapur","Murtijapur","Risod"],"Amravati":["Achalpur","Amravati","Badnera","Daryapur","Melghat","Teosa"],"Aurangabad":["AurangabadCentral","AurangabadEast","AurangabadWest","Gangapur","Kannad","Vaijapur"],"Baramati":["Baramati","Bhor","Daund","Indapur","Khadakwasala","Purandar"],"Beed":["Ashti","Beed","Georai","Kaij","Majalgaon","Parli"],"Bhandara Gondiya":["ArjuniMorgaon","Bhandara","Gondiya","Sakoli","Tirora","Tumsar"],"Bhiwandi":["BhiwandiEast","BhiwandiRural","BhiwandiWest","KalyanWest","Murbad","Shahapur"],"Buldhana":["Buldhana","Chikhli","Jalgaon(Jamod)","Khamgaon","Mehkar","SindkhedRaja"],"Chandrapur":["Arni","Ballarpur","Chandrapur","Rajura","Wani","Warora"],"Dhule":["Baglan","DhuleRural","DhuleUrban","MalegaonCentral","MalegaonOuter","Sindkheda"],"Dindori":["Chandvad","Dindori","Kalwan","Nandgaon","Niphad","Yevla"],"Gadchiroli - Chimur":["Aheri","Amgaon","Armori","Brahmapuri","Chimur","Gadchiroli"],"Hatkanangale":["Hatkanangle","Ichalkaranji","Islampur","Shahuwadi","Shirala","Shirol"],"Hingoli":["Basmath","Hadgaon","Hingoli","Kalamnuri","Kinwat","Umarkhed"],"Jalgaon":["Amalner","Chalisgaon","Erandol","Jalgaon City","Jalgaon Rural","Pachora"],"Jalna":["Badnapur","Bhokardan","Jalna","Paithan","Phulambri","Sillod"],"Kalyan":["Ambernath","Dombivali","KalyanEast","KalyanRural","Mumbra","Ulhasnagar"],"Kolhapur":["Chandgad","Kagal","Karvir","KolhapurNorth","KolhapurSouth","Radhanagari"],"Latur":["Ahmadpur","LaturCity","LaturRural","Loha","Nilanga","Udgir"],"Madha":["Karmala","Madha","Malshiras","Man","Phaltan","Sangole"],"Maval":["Chinchwad","Karjat","Maval","Panvel","Pimpri","Uran"],"Mumbai North":["Borivali","Charkop","Dahisar","KandivaliEast","Magathane","MaladWest"],"Mumbai North Central":["Chandivali","Kalina","Kurla","VandreEast","VandreWest","VileParle"],"Mumbai North East":["BhandupWest","GhatkoparEast","GhatkoparWest","MankhurdShivajiNagar","Mulund","Vikhroli"],"Mumbai North West":["AndheriEast","AndheriWest","Dindoshi","Goregaon","JogeshwariEast","Versova"],"Mumbai South":["Byculla","Colaba","MalabarHill","Mumbadevi","Shivadi","Worli"],"Mumbai South Central":["AnushaktiNagar","Chembur","Dharavi","Mahim","SionKoliwada","Wadala"],"Nagpur":["NagpurCentral","NagpurEast","NagpurNorth","NagpurSouth","NagpurSouthWest","NagpurWest"],"Nanded":["Bhokar","Deglur","Mukhed","Naigaon","NandedNorth","NandedSouth"],"Nandurbar":["Akkalkuwa","Nandurbar","Nawapur","Sakri","Shahada","Shirpur"],"Nashik":["Deolali","Igatpuri","NashikCentral","NashikEast","NashikWest","Sinnar"],"Osmanabad":["Ausa","Barshi","Osmanabad","Paranda","Tuljapur","Umarga"],"Palghar":["Boisar","Dahanu","Nalasopara","Palghar","Vasai","Vikramgad"],"Parbhani":["Gangakhed","Ghansawangi","Jintur","Parbhani","Partur","Pathri"],"Pune":["KasbaPeth","Kothrud","Parvati","PuneCantonment","Shivajinagar","VadgaonSheri"],"Raigad":["Alibag","Dapoli","Guhagar","Mahad","Pen","Shrivardhan"],"Ramtek":["Hingna","Kamthi","Katol","Ramtek","Savner","Umred"],"Ratnagiri- Sindhudurg":["Chiplun","Kankavli","Kudal","Rajapur","Ratnagiri","Sawantwadi"],"Raver":["Bhusawal","Chopda","Jamner","Malkapur","Muktainagar","Raver"],"Sangli":["Jat","Khanapur","Miraj","Palus","Sangli","Tasgaon"],"Satara":["KaradNorth","KaradSouth","Koregaon","Patan","Satara","Wai"],"Shirdi":["Akole","Kopargaon","Nevasa","Sangamner","Shirdi","Shrirampur"],"Shirur":["Ambegaon","Bhosari","Hadapsar","Junnar","KhedAlandi","Shirur"],"Solapur":["Akkalkot","Mohol","Pandharpur","SolapurCityCentral","SolapurCityNorth","SolapurSouth"],"Thane":["Airoli","Belapur","Kopri","MiraBhayandar","Ovala","Thane"],"Wardha":["Arvi","Deoli","DhamangaonRailway","Hinganghat","Morshi","Wardha"],"Yavatmal- Washim":["Digras","Karanja","Pusad","Ralegaon","Washim","Yavatmal"]},"Manipur":{"Inner Manipur":["Andro","Bishenpur","Heingang","Inner Manipur","Keirao","Keisamthong","Khetrigao","Khundrakpam","Khurai","Konthoujam","Kumbi","Lamlai","Lamsang","Langthabal","Lilong","Mayang Imphal","Moirang","Nambol","Naoria Pakhanglakpa","Oinam","Patsoi","Sagolband","Sekmai","Singjamei","Thanga","Thangmeiband","Thongju","Thoubal","Uripok","Wangkhei","Wangkhem","Wangoi","Yaiskul"],"Outer Manipur":["Chandel","Chingai","Churachandpur","Heirok","Henglep","Hiyanglam","Jiribam","Kakching","Kangpokpi","Karong","Khangabok","Mao","Nungba","Outer Manipur","Phungyar","Saikot","Saikul","Saitu","Singhat","Sugnoo","Tadubi","Tamei","Tamenglong","Tengnoupal","Thanlon","Tipaimukh","Ukhrul","Wabgai","Wangjing Tentha"]},"Meghalaya":{"Shillong":["AMLAREM","EAST SHILLONG","JIRANG","JOWAI","KHLIEHRIAT","MAIRANG","MAWHATI","MAWKYNREW","MAWKYRWAT","MAWLAI","MAWPHLANG","MAWRYNGKNENG","MAWSHYNRUT","MAWSYNRAM","MAWTHADRAISHAN","MOWKAIAW","MYLLIEM","NARTIANG","NONGKREM","NONGPOH","NONGSTOIN","NONGTHYMMAI","NORTH SHILLONG","PYNTHORUMKHRAH","PYNURSLA","RALIANG","RAMBRAI JYRNGAM","RANIKOR","SHELLA","SOHIONG","SOHRA","SOUTH SHILLONG","SUTNGA SAIPUNG","UMROI","UMSNING","WEST SHILLONG"],"Tura":["AMPATI","BAGHMARA","BAJENGDOBA","CHOKPOT","DADENGGRE","DALU","GAMBEGRE","KHARKUTTA","MAHENDRAGANJ","MENDIPATHAR","NORTH TURA","PHULBARI","RAJABALA","RAKSAMGRE","RANGSAKONA","RESUBELPARA","RONGARA SIJU","RONGJENG","SALMANPARA","SELSELLA","SONGSAK","SOUTH TURA","TIKRIKILLA","WILLIAM NAGAR"]},"Mizoram":{"MIZORAM":["AIZAWL EAST I","AIZAWL EAST II","AIZAWL NORTH I","AIZAWL NORTH II","AIZAWL NORTH III","AIZAWL SOUTH I","AIZAWL SOUTH II","AIZAWL SOUTH III","AIZAWL WEST I","AIZAWL WEST II","AIZAWL WEST III","CHALFILH","CHAMPHAI NORTH","CHAMPHAI SOUTH","DAMPA","EAST TUIPUI","HACHHEK","HRANGTURZO","KOLASIB","LAWNGTLAI EAST","LAWNGTLAI WEST","LENGTENG","LUNGLEI EAST","LUNGLEI NORTH","LUNGLEI SOUTH","LUNGLEI WEST","MAMIT","PALAK","SAIHA","SERCHHIP","SERLUI","SOUTH TUIPUI","TAWI","THORANG","TUICHANG","TUICHAWNG","TUIKUM","TUIRIAL","TUIVAWL","WEST TUIPUI"]},"NCT OF Delhi":{"Chandni Chowk":["ADARSH NAGAR","BALLIMARAN","CHANDNI CHOWK","MATIA MAHAL","MODEL TOWN","SADAR BAZAR","SHAKUR BASTI","SHALIMAR BAGH","TRI NAGAR","WAZIRPUR"],"East Delhi":["GANDHI NAGAR","JANGPURA","KONDLI","KRISHNA NAGAR","LAXMI NAGAR","OKHLA","PATPARGANJ","SHAHDARA","TRILOKPURI","VISHWAS NAGAR"],"New Delhi":["DELHI CANTT","GREATER KAILASH","KAROL BAGH","KASTURBA NAGAR","MALVIYA NAGAR","MOTI NAGAR","NEW DELHI","PATEL NAGAR","R K PURAM","RAJINDER NAGAR"],"North-East Delhi":["BABARPUR","BURARI","GHONDA","GOKALPUR","KARAWAL NAGAR","MUSTAFABAD","ROHTAS NAGAR","SEELAMPUR","SEEMA PURI","TIMARPUR"],"North-West Delhi":["BADLI","BAWANA","KIRARI","MANGOL PURI","MUNDKA","NANGLOI JAT","NERELA","RITHALA","ROHINI","SULTANPUR MAJRA"],"South Delhi":["AMBEDKAR NAGAR","BADARPUR","BIJWASAN","CHHATARPUR","DEOLI","KALKAJI","MEHRAULI","PALAM","SANGAM VIHAR","TUGHLAKABAD"],"West Delhi":["DWARKA","HARI NAGAR","JANAKPURI","MADIPUR","MATIALA","NAJAFGARH","RAJOURI GARDEN","TILAK NAGAR","UTTAM NAGAR","VIKASPURI"]},"Nagaland":{"Nagaland":["Aboi","Aghunato","Akuluto","Alongtaki","Angetyongpang","Aonglenden","Arkakong","Atoizu","Bhandari","Chazouba","Chizami","Dimapur-I","Dimapur-II","Dimapur-III","Ghaspani-I","Ghaspani-II","Impur","Jangpetkong","Kohima Town","Koridang","Longkhim Chare","Longleng","Meluri","Moka","Mokokchung Town","Mon Town","Mongoya","Noklak","Noksen","Northern Angami-I","Northern Angami-II","Peren","Pfutsero","Phek","Phomching","Pughoboto","Pungro Kiphire","Sanis","Satakha","Seyochung Sitimi","Shamator Chessore","Southern Angami-I","Southern Angami-II","Suruhuto","Tamlu","Tapi","Tehok","Tening","Thonoknyu","Tizit","Tobu","Tseminyu","Tuensang Sadar-I","Tuensang Sadar-II","Tuli","Tyui","Wakching","Western Angami","Wokha","Zunheboto"]},"Odisha":{"Aska":["Aska","Hinjili","Kabisuryanagar","Khalikote","Polasara","Sanakhemundi","Surada"],"Balasore":["Badasahi","Balasore","Basta","Bhograi","Jaleswar","Nilgiri","Remuna"],"Bargarh":["Attabira","Bargarh","Bhatli","Bijepur","Brajarajnagar","Jharsuguda","Padampur"],"Berhampur":["Berhampur","Chhatrapur","Chikiti","Digapahandi","Gopalpur","Mohana","Paralakhemundi"],"Bhadrak":["Basudevpur","Bhadrak","Bhandaripokhari","Chandabali","Dhamnagar","Simulia","Soro"],"Bhubaneswar":["Begunia","Bhubaneswar Central","Bhubaneswar North","Ekamra-Bhubaneswar","Jatani","Jayadev","Khurda"],"Bolangir":["Birmaharajpur","Bolangir","Kantabanji","Loisingha","Patnagarh","Sonepur","Titlagarh"],"Cuttack":["Athagarh","Banki","Barabati-Cuttack","Baramba","Choudwar-Cuttack","Cuttack Sadar","Khandapada"],"Dhenkanal":["Angul","Dhenkanal","Hindol","Kamakhyanagar","Pallahara","Parjanga","Talcher"],"Jagatsinghpur":["Balikuda-Erasama","Jagatsinghpur","Kakatpur","Niali","Nimapara","Paradeep","Tirtol"],"Jajpur":["Barachana","Bari","Binjharpur","Dharmasala","Jajpur","Korei","Sukinda"],"Kalahandi":["Bhawanipatna","Dharamgarh","Junagarh","Khariar","Lanjigarh","Narla","Nuapada"],"Kandhamal":["Baliguda","Bhanjanagar","Boudh","Daspalla","G. Udayagiri","Kantamal","Phulbani"],"Kendrapara":["Aul","Kendrapara","Mahakalapada","Mahanga","Patkura","Rajanagar","Salipur"],"Keonjhar":["Anandapur","Champua","Ghasipura","Karanjia","Keonjhar","Patna","Telkoi"],"Koraput":["Bissam Cuttack","Gunupur","Jeypore","Koraput","Lakshmipur","Pottangi","Rayagada"],"Mayurbhanj":["Bangriposi","Baripada","Jashipur","Morada","Rairangpur","Saraskana","Udala"],"Nabarangpur":["Chitrakonda","Dabugam","Jharigam","Kotpad","Malkangiri","Nabarangpur","Umerkote"],"Puri":["Brahmagiri","Chilika","Nayagarh","Pipili","Puri","Ranpur","Satyabadi"],"Sambalpur":["Athamallik","Chhendipada","Deogarh","Kuchinda","Rairakhol","Rengali","Sambalpur"],"Sundargarh":["Biramitrapur","Bonai","Raghunathpali","Rajgangpur","Rourkela","Sundargarh","Talsara"]},"Puducherry":{"PUDUCHERRY":["ARIANKUPPAM","BAHOUR","EMBALAM","INDIRA NAGAR","KADIRGAMAM","KALAPET","KAMARAJ NAGAR","KARAIKAL NORTH","KARAIKAL SOUTH","LAWSPET","MAHE","MANAVELY","MANGALAM","MANNADIPET","MUDALIARPET","MUTHIALPET","NEDUNGADU","NELLITHOPE","NERAVY-T.R.PATTINAM","NETTAPAKKAM","ORLEAMPETH","OUPALAM","OUSSUDU","OZHUKARAI","RAJ BHAVAN","THATTANCHAVADY","THIRUBHUVANAI","THIRUNALLAR","VILLIANUR","YANAM"]},"Punjab":{"Amritsar":["Ajnala","Amritsar Central","Amritsar East","Amritsar North","Amritsar South","Amritsar West","Attari","Majitha","Raja Sansi"],"Anandpur Sahib":["Anandpur Sahib","Balachaur","Banga","Chamkaur Sahib","Garhshankar","Kharar","Nawan Shahr","Rupnagar","S A S Nagar"],"Bathinda":["Bathinda Rural","Bathinda Urban","Bhucho Mandi","Budhlada","Lambi","Mansa","Maur","Sardulgarh","Talwandi Sabo"],"Faridkot":["Bhagha Purana","Dharamkot","Faridkot","Gidderbaha","Jaitu","Kotkapura","Moga","Nihal Singh Wala","Rampura Phul"],"Fatehgarh Sahib":["Amargarh","Amloh","Bassi Pathana","Fatehgarh Sahib","Khanna","Payal","Raikot","Sahnewal","Samrala"],"Firozpur":["Abohar","Balluana","Fazilka","Firozpur City","Firozpur Rural","Guru Har Sahai","Jalalabad","Malout","Muktsar"],"Gurdaspur":["Batala","Bhoa","Dera Baba Nanak","Dina Nagar","Fatehgarh Churian","Gurdaspur","Pathankot","Qadian","Sujanpur"],"Hoshiarpur":["Bholath","Chabbewal","Dasuya","Hoshiarpur","Mukerian","Phagwara","Sham Chaurasi","Sri Hargobindpur","Urmar"],"Jalandhar":["Adampur","Jalandhar Cantt","Jalandhar Central","Jalandhar North","Jalandhar West","Kartarpur","Nakodar","Phillaur","Shahkot"],"Khadoor Sahib":["Baba Bakala","Jandiala","Kapurthala","Khadoor Sahib","Khem Karan","Patti","Sultanpur Lodhi","Tarn Taran","Zira"],"Ludhiana":["Atam Nagar","Dakha","Gill","Jagraon","Ludhiana Central","Ludhiana East","Ludhiana North","Ludhiana South","Ludhiana West"],"Patiala":["Dera Bassi","Ghanaur","Nabha","Patiala","Patiala Rural","Rajpura","Samana","Sanour","Shutrana"],"Sangrur":["Barnala","Bhadaur","Dhuri","Dirba","Lehra","Malerkotla","Mehal Kalan","Sangrur","Sunam"]},"Rajasthan":{"AJMER":["AJMER NORTH","AJMER SOUTH","DUDU","KEKRI","KISHANGARH","MASUDA","NASIRABAD","PUSHKAR"],"ALWAR":["ALWAR RURAL","ALWAR URBAN","BEHROR","KISHANGARH BAS","MUNDAWAR","RAJGARH LAXMANGARH","RAMGARH","TIJARA"],"BANSWARA":["BAGIDORA","BANSWARA","CHORASI","DUNGARPUR","GARHI","GHATOL","KUSHALGARH","SAGWARA"],"BARMER":["BARMER","BAYTOO","CHOHTAN","GUDAMALANI","JAISALMER","PACHPADRA","SHEO","SIWANA"],"BHARATPUR":["BAYANA","BHARATPUR","DEEG KUMHER","KAMAN","KATHUMAR","NADBAI","NAGAR","WEIR"],"BHILWARA":["ASIND","BHILWARA","HINDOLI","JAHAZPUR","MANDAL","MANDALGARH","SAHARA","SHAHPURA"],"BIKANER":["ANUPGARH","BIKANER EAST","BIKANER WEST","DUNGARGARH","KHAJUWALA","KOLAYAT","LUNKARANSAR","NOKHA"],"CHITTORGARH":["BARI SADRI","BEGUN","CHITTORGARH","KAPASAN","MAVLI","NIMBAHERA","PRATAPGARH","VALLABNAGAR"],"CHURU":["BHADRA","CHURU","NOHAR","RATANGARH","SADULPUR","SARDARSHAHAR","SUJANGARH","TARANAGAR"],"DAUSA":["BANDIKUI","BASSI","CHAKSU","DAUSA","LALSOT","MAHUWA","SIKRAI","THANAGAZI"],"GANGANAGAR":["GANGANAGAR","HANUMANGARH","KARANPUR","PILIBANGA","RAISINGHNAGAR","SADULSHAHAR","SANGARIA","SURATGARH"],"JAIPUR":["ADARSH NAGAR","BAGRU","CIVIL LINES","HAWAMAHAL","KISHANPOLE","MALVIYA NAGAR","SANGANER","VIDHYADHAR NAGAR"],"JAIPUR RURAL":["AMBER","BANSUR","JAMWA RAMGARH","JHOTWARA","KOTPUTLI","PHULERA","SHAHPURA","VIRATNAGAR"],"JALORE":["AHORE","BHINMAL","JALORE","PINDWARA ABU","RANIWARA","REODAR","SANCHORE","SIROHI"],"JHALAWAR-BARAN":["ANTA","BARAN-ATRU","CHHABRA","DAG","JHALRAPATAN","KHANPUR","KISHANGANJ","MANOHAR THANA"],"JHUNJHUNU":["FATEHPUR","JHUNJHUNU","KHETRI","MANDAWA","NAWALGARH","PILANI","SURAJGARH","UDAIPURWATI"],"JODHPUR":["JODHPUR","LOHAWAT","LUNI","PHALODI","POKARAN","SARDARPURA","SHERGARH","SOORSAGAR"],"KARAULI-DHOLPUR":["BARI","BASERI","DHOLPUR","HINDAUN","KARAULI","RAJAKHERA","SAPOTRA","TODABHIM"],"KOTA":["BUNDI","KESHORAIPATAN","KOTA NORTH","KOTA SOUTH","LADPURA","PIPALDA","RAMGANJ MANDI","SANGOD"],"NAGAUR":["DEEDWANA","JAYAL","KHINVSAR","LADNUN","MAKRANA","NAGAUR","NAWAN","PARBATSAR"],"PALI":["BALI","BHOPALGARH","BILARA","MARWAR JUNCITON","OSIAN","PALI","SOJAT","SUMERPUR"],"RAJSAMAND":["BEAWAR","BHIM","DEGANA","JAITARAN","KUMBHALGARH","MERTA","NATHDWARA","RAJSAMAND"],"SIKAR":["CHOMU","DANTARAMGARH","DHOD","KHANDELA","LACHMANGARH","NEEM KA THANA","SIKAR","SRIMADHOPUR"],"TONK-SAWAI MADHOPUR":["BAMANWAS","DEOLI-UNIARA","GANGAPUR","KHANDAR","MALPURA","NIWAI","SAWAI MADHOPUR","TONK"],"UDAIPUR":["ASPUR","DHARIAWAD","GOGUNDA","JHADOL","KHERWARA","SALUMBER","UDAIPUR","UDAIPUR RURAL"]},"Sikkim":{"Sikkim":["ARITHANG","BARFUNG","CHUJACHEN","DARAMDIN","DJONGU","GANGTOK","GNATHANG-MACHONG","GYALSHING-BARNYAK","KABI LUNGCHUK","KHAMDONG-SINGTAM","LACHEN MANGAN","MANEYBONG-DENTAM","MARTAM-RUMTEK","MELLI","NAMCHEYBUNG","NAMCHI-SINGHITHANG","NAMTHANG-RATEYPANI","POKLOK-KAMRANG","RANGANG-YANGANG","RHENOCK","RINCHENPONG","SALGHARI-ZOOM","SHYARI","SORENG-CHAKUNG","TEMI-NAMPHING","TUMEN-LINGI","UPPER BURTUK","UPPER TADONG","WEST PENDAM","YANGTHANG","YUKSOM TASHIDING"]},"Tamil Nadu":{"ARAKKONAM":["Arakkonam","Arcot","Katpadi","Ranipet","Sholinghur","Tiruttani"],"ARANI":["Arani","Cheyyar","Gingee","Mailam","Polur","Vandavasi"],"CHENNAI CENTRAL":["Anna Nagar","Chepauk-Thiruvallikeni","Egmore","Harbour","Thousand Lights","Villivakkam"],"CHENNAI NORTH":["Dr.Radhakrishnan Nagar","Kolathur","Perambur","Royapuram","Thiru-Vi-Ka-Nagar","Thiruvottiyur"],"CHENNAI SOUTH":["Mylapore","Saidapet","Shozhinganallur","Thiyagarayanagar","Velachery","Virugampakkam"],"CHIDAMBARAM":["Ariyalur","Bhuvanagiri","Chidambaram","Jayankondam","Kattumannarkoil","Kunnam"],"COIMBATORE":["Coimbatore (North)","Coimbatore (South)","Kavundampalayam","Palladam","Singanallur","Sulur"],"CUDDALORE":["Cuddalore","Kurinjipadi","Neyveli","Panruti","Tittakudi","Vriddhachalam"],"DHARMAPURI":["Dharmapuri","Harur","Mettur","Palacodu","Pappireddipatti","Pennagaram"],"DINDIGUL":["Athoor","Dindigul","Natham","Nilakkottai","Oddanchatram","Palani"],"ERODE":["Dharapuram","Erode (East)","Erode (West)","Kangayam","Kumarapalayam","Modakkurichi"],"KALLAKURICHI":["Attur","Gangavalli","Kallakurichi","Rishivandiyam","Sankarapuram","Yercaud"],"KANCHEEPURAM":["Chengalpattu","Cheyyur","Kancheepuram","Madurantakam","Thiruporur","Uthiramerur"],"KANNIYAKUMARI":["Colachal","Kanniyakumari","Killiyoor","Nagercoil","Padmanabhapuram","Vilavancode"],"KARUR":["Aravakurichi","Karur","Krishnarayapuram","Manapparai","Vedasandur","Viralimalai"],"KRISHNAGIRI":["Bargur","Hosur","Krishnagiri","Thalli","Uthangarai","Veppanahalli"],"MADURAI":["Madurai Central","Madurai East","Madurai North","Madurai South","Madurai West","Melur"],"MAYILADUTHURAI":["Kumbakonam","Mayiladuthurai","Papanasam","Poompuhar","Sirkazhi","Thiruvidaimarudur"],"NAGAPATTINAM":["Kilvelur","Nagapattinam","Nannilam","Thiruthuraipoondi","Thiruvarur","Vedaranyam"],"NAMAKKAL":["Namakkal","Paramathi-Velur","Rasipuram","Sankari","Senthamangalam","Tiruchengodu"],"NILGIRIS":["Avanashi","Bhavanisagar","Coonoor","Gudalur","Mettuppalayam","Udhagamandalam"],"PERAMBALUR":["Kulithalai","Lalgudi","Manachanallur","Musiri","Perambalur","Thuraiyur"],"POLLACHI":["Kinathukadavu","Madathukulam","Pollachi","Thondamuthur","Udumalaipettai","Valparai"],"RAMANATHAPURAM":["Aranthangi","Mudhukulathur","Paramakudi","Ramanathapuram","Tiruchuli","Tiruvadanai"],"SALEM":["Edappadi","Omalur","Salem (North)","Salem (South)","Salem (West)","Veerapandi"],"SIVAGANGA":["Alangudi","Karaikudi","Manamadurai","Sivaganga","Thirumayam","Tiruppattur"],"SRIPERUMBUDUR":["Alandur","Ambattur","Maduravoyal","Pallavaram","Sriperumbudur","Tambaram"],"TENKASI":["Kadayanallur","Rajapalayam","Sankarankovil","Srivilliputhur","Tenkasi","Vasudevanallur"],"THANJAVUR":["Mannargudi","Orathanadu","Pattukkottai","Peravurani","Thanjavur","Thiruvaiyaru"],"THENI":["Andipatti","Bodinayakanur","Cumbum","Periyakulam","Sholavandan","Usilampatti"],"THOOTHUKKUDI":["Kovilpatti","Ottapidaram","Srivaikuntam","Thoothukkudi","Tiruchendur","Vilathikulam"],"TIRUCHIRAPPALLI":["Gandarvakkottai","Pudukkottai","Srirangam","Thiruverumbur","Tiruchirappalli (East)","Tiruchirappalli (West)"],"TIRUNELVELI":["Alangulam","Ambasamudram","Nanguneri","Palayamkottai","Radhapuram","Tirunelveli"],"TIRUPPUR":["Anthiyur","Bhavani","Gobichettipalayam","Perundurai","Tiruppur (North)","Tiruppur (South)"],"TIRUVALLUR":["Avadi","Gummidipoondi","Madavaram","Ponneri","Poonamallee","Thiruvallur"],"TIRUVANNAMALAI":["Chengam","Jolarpet","Kalasapakkam","Kilpennathur","Tirupattur","Tiruvannamalai"],"VELLORE":["Ambur","Anaikattu","Gudiyattam","Kilvaithinankuppam","Vaniyambadi","Vellore"],"VILUPPURAM":["Tindivanam","Tirukkoyilur","Ulundurpettai","Vanur","Vikravandi","Viluppuram"],"VIRUDHUNAGAR":["Aruppukkottai","Sattur","Sivakasi","Thirumangalam","Thiruparankundram","Virudhunagar"]},"Telangana":{"Adilabad":["Adilabad","Asifabad","Boath","Khanapur","Mudhole","Nirmal","Sirpur"],"Bhongir":["Alair","Bhongir","Ibrahimpatnam","Jangoan","Munugode","Nakrekal","Thungathurthi(SC)"],"Chevella":["Chevella","Maheswaram","Pargi","Rajendranagar","Serilingampally","Tandur","Vicarabad"],"Hyderabad":["Bahadurpura","Chandrayangutta","Charminar","Goshamahal","Karwan","Malakpet","Yakutpura"],"Karimnagar":["Choppadandi","Husnabad","Huzurabad","Karimnagar","Manakondur","Sircilla","Vemulawada"],"Khammam":["Aswaraopeta","Khammam","Kothagudem","Madhira","Palair","Sathupalle","Wyra"],"Mahabubabad":["Bhadrachalam","Dornakal","Mahabubabad","Mulug","Narsampet","Pinapaka","Yellandu"],"Mahbubnagar":["Devarkadra","Jadcherla","Kodangal","Mahbubnagar","Makthal","Narayanpet","Shadnagar"],"Malkajgiri":["Kukatpally","Lal Bahadur Nagar","Malkajgiri","Medchal","Quthbullapur","Secunderabad Cantt","Uppal"],"Medak":["Dubbak","Gajwel","Medak","Narsapur","Patancheru","Sangareddy","Siddipet"],"Nagarkurnool":["Achampet","Alampur(SC)","Gadwal","Kalwakurthy","Kollapur","Nagarkurnool","Wanaparthy"],"Nalgonda":["Devarakonda","Huzurnagar","Kodad","Miryalaguda","Nagarjuna Sagar","Nalgonda","Suryapet"],"Nizamabad":["Armur","Balkonda","Bodhan","Jagtial","Koratla","Nizamabad (Rural)","Nizamabad (Urban)"],"Peddapalle":["Bellampalli","Chennur","Dharmapuri","Mancherial","Manthani","Peddapalle","Ramagundam"],"Secunderabad":["Amberpet","Jubilee Hills","Khairatabad","Musheerabad","Nampally","Sanathnagar","Secunderabad"],"Warangal":["Bhupalpalle","Ghanpur (Station)","Palakurthi","Parkal","Waradhanapet","Warangal East","Warangal West"],"Zahirabad":["Andole","Banswada","Jukkal","Kamareddy","Narayankhed","Yellareddy","Zaheerabad"]},"Tripura":{"Tripura East":["Amarpur","Ambassa","Ampinagar","Asharambari","Bagbassa","Chandipur","Chawmanu","Dharmanagar","Fatikroy","Hrishyamukh","Jolaibari","Jubarajnagar","Kadamtala-Kurti","Kailashahar","Kalyanpur-Pramodnagar","Kamalpur","Kanchanpur","Karamchara","Karbook","Khowai","Krishnapur","Manu","Pabiachara","Panisagar","Pecharthal","Raima Valley","Ramchandraghat","Sabroom","Surma","Teliamura"],"Tripura West":["Agartala","Badharghat","Bagma","Bamutia","Banamalipur","Barjala","Belonia","Bishalgarh","Boxanagar","Charilam","Dhanpur","Golaghati","Kakraban-Salgarah","Kamalasagar","Khayerpur","Majlishpur","Mandaibazar","Matarbari","Mohanpur","Nalchar","Pratapgarh","Radhakishorepur","Rajnagar","Ramnagar","Santirbazar","Simna","Sonamura","Suryamaninagar","Takarjala","Town Bordowali"]},"Uttar Pradesh":{"Agra":["Agra Cantt.","Agra North","Agra South","Etmadpur","Jalesar"],"Akbarpur":["Akbarpur - Raniya","Bithoor","Ghatampur","Kalyanpur","Maharajpur"],"Aligarh":["Aligarh","Atrauli","Barauli","Khair","Koil"],"Allahabad":["Allahabad South","Bara","Karachhana","Koraon","Meja"],"Ambedkar Nagar":["Akbarpur","Goshainganj","Jalalpur","Katehari","Tanda"],"Amethi":["Amethi","Gauriganj","Jagdishpur","Salon","Tiloi"],"Amroha":["Amroha","Dhanaura","Garhmukteshwar","Hasanpur","Naugawan Sadat"],"Aonla":["Aonla","Bithari Chainpur","Dataganj","Faridpur","Shekhupur"],"Azamgarh":["Azamgarh","Gopalpur","Mehnagar","Mubarakpur","Sagri"],"Badaun":["Badaun","Bilsi","Bisauli","Gunnaur","Sahaswan"],"Baghpat":["Baghpat","Baraut","Chhaprauli","Modi Nagar","Siwalkhas"],"Baharaich":["Bahraich","Balha","Mahasi","Matera","Nanpara"],"Ballia":["Bairia","Ballia Nagar","Mohammadabad","Phephana","Zahoorabad"],"Banda":["Baberu","Banda","Chitrakoot","Manikpur","Naraini"],"Bansgaon":["Bansgaon","Barhaj","Chauri-Chaura","Chillupar","Rudrapur"],"Barabanki":["Barabanki","Haidergarh","Kursi","Ram Nagar","Zaidpur"],"Bareilly":["Bareilly","Bareilly Cantt.","Bhojipura","Meerganj","Nawabganj"],"Basti":["Basti Sadar","Harraiya","Kaptanganj","Mahadewa","Rudhauli"],"Bhadohi":["Aurai","Bhadohi","Gyanpur","Handia","Pratappur"],"Bijnor":["Bijnor","Chandpur","Hastinapur","Meerapur","Purqazi"],"Bulandshahr":["Anupshahr","Bulandshahr","Debai","Shikarpur","Syana"],"Chandauli":["Ajagara","Mughalsarai","Saiyadraja","Sakaldiha","Shivpur"],"Deoria":["Deoria","Fazilnagar","Pathardeva","Rampur Karkhana","Tamkuhi Raj"],"Dhaurahra":["Dhaurahra","Hargaon","Kasta","Maholi","Mohammdi"],"Domariyaganj":["Bansi","Doomariyaganj","Itwa","Kapilvastu","Shohratgarh"],"Etah":["Amanpur","Etah","Kasganj","Marhara","Patiyali"],"Etawah":["Auraiya","Bharthana","Dibiyapur","Etawah","Sikandra"],"Faizabad":["Ayodhya","Bikapur","Dariyabad","Milkipur","Rudauli"],"Farrukhabad":["Aliganj","Amritpur","Bhojpur","Farrukhabad","Kaimganj"],"Fatehpur":["Ayah Shah","Bindki","Fatehpur","Husainganj","Jahanabad","Khaga"],"Fatehpur Sikri":["Agra Rural","Bah","Fatehabad","Fatehpur Sikri","Kheragarh"],"Firozabad":["Firozabad","Jasrana","Shikohabad","Sirsaganj","Tundla"],"Gautam Buddha Nagar":["Dadri","Jewar","Khurja","Noida","Sikandrabad"],"Ghaziabad":["Dholana","Ghaziabad","Loni","Muradnagar","Sahibabad"],"Ghazipur":["Ghazipur","Jakhanian","Jangipur","Saidpur","Zamania"],"Ghosi":["Ghosi","Madhuban","Mau","Muhammadabad- Gohna (SC)","Rasara"],"Gonda":["Gaura","Gonda","Mankapur","Mehnaun","Utraula"],"Gorakhpur":["Caimpiyarganj","Gorakhpur Rural","Gorakhpur Urban","Pipraich","Sahajanwa"],"Hamirpur":["Charkhari","Hamirpur","Mahoba","Rath","Tindwari"],"Hardoi":["Gopamau","Hardoi","Sandi","Sawaijpur","Shahabad"],"Hathras":["Chharra","Hathras","Iglas","Sadabad","Sikandra Rao"],"Jalaun":["Bhognipur","Garautha","Kalpi","Madhaugarh","Orai"],"Jaunpur":["Badlapur","Jaunpur","Malhani","Mungra Badshahpur","Shahganj"],"Jhansi":["Babina","Jhansi Nagar","Lalitpur","Mauranipur","Mehroni"],"Kairana":["Gangoh","Kairana","Nakur","Shamli","Thana Bhawan"],"Kaiserganj":["Colonelganj","Kaiserganj","Katra Bazar","Payagpur","Tarabganj"],"Kannauj":["Bidhuna","Chhibramau","Kannauj","Rasulabad","Tirwa"],"Kanpur":["Arya Nagar","Govindnagar","Kanpur Cantt.","Kidwai Nagar","Sishamau"],"Kaushambi":["Babaganj","Chail","Kunda","Manjhanpur","Sirathu"],"Kheri":["Gola Gokrannath","Lakhimpur","Nighasan","Palia","SRI NAGAR (SC)"],"Kushi Nagar":["Hata","Khadda","Kushinagar","Padrauna","Ramkola"],"Lalganj":["Atrauliya","Didarganj","Lalganj","Nizamabad","Phoolpur Pawai"],"Lucknow":["Lucknow Cantt.","Lucknow Central","Lucknow East","Lucknow North","Lucknow West"],"Machhlishahr":["Kerakat","Machhlishahr","Mariyahu","Pindra","Zafrabad"],"Maharajganj":["Maharajganj","Nautanwa","PANIYRA","Pharenda","Siswa"],"Mainpuri":["Bhongaon","Jaswantnagar","Karhal","Kishani","Mainpuri"],"Mathura":["Baldev","Chhata","Goverdhan","Mant","Mathura"],"Meerut":["Hapur","Kithore","Meerut","Meerut Cantt.","Meerut South"],"Mirzapur":["Chhanbey","Chunar","Majhawan","Marihan","Mirzapur"],"Misrikh":["Balamau","Bilgram-Mallanwan","Bilhaur","Misrikh","Sandila"],"Mohanlalganj":["Bakshi Kaa Talab","Malihabad","Mohanlalganj","Sarojini Nagar","Sidhauli"],"Moradabad":["Barhapur","Kanth","Moradabad Nagar","Moradabad Rural","Thakurdwara"],"Muzaffarnagar":["Budhana","Charthawal","Khatauli","Muzaffar Nagar","Sardhana"],"Nagina":["Dhampur","Nagina","Najibabad","Nehtaur","Noorpur"],"Phulpur":["Allahabad North","Allahabad West","Phaphamau","Phulpur","Soraon"],"Pilibhit":["Baheri","Barkhera","Bisalpur","Pilibhit","Puranpur"],"Pratapgarh":["Patti","Pratapgarh","Rampur Khas","Raniganj","VISHWANATH GANJ"],"Rae Bareli":["Bachhrawan","Harchandpur","Rae Bareli","Sareni","Unchahar"],"Rampur":["Bilaspur","Chamraua","Milak","Rampur","Suar"],"Robertsganj":["Chakia","Duddhi","Ghorawal","Obra","Robertsganj"],"Saharanpur":["Behat","Deoband","Rampur Maniharan","Saharanpur","Saharanpur Nagar"],"Salempur":["Bansdih","Belthara Road","Bhatpar Rani","Salempur","Sikanderpur"],"Sambhal":["Asmoli","Bilari","Chandausi","Kundarki","Sambhal"],"Sant Kabir Nagar":["Alapur","Dhanghata","Khajani","Khalilabad","Menhdawal"],"Shahjahanpur":["Dadraul","Jalalabad","Katra","Powayan","Shahjahanpur","Tilhar"],"Shrawasti":["Balrampur","Bhinga","Gainsari","Shrawasti","Tulsipur"],"Sitapur":["Biswan","Laharpur","Mahmoodabad","Sevata","Sitapur"],"Sultanpur":["Isauli","Kadipur","Lambhua","Sadar","Sultanpur"],"Unnao":["Bangermau","Bhagwantnagar","Mohan","Purwa","Safipur","Unnao"],"Varanasi":["Rohaniya","Sevapuri","Varanasi Cantt.","Varanasi North","Varanasi South"]},"Uttarakhand":{"Almora":["Almora","Bageshwar","Champawat","Dharchula","Didihat","Dwarahat","Gangolihat","Jageshwar","Kapkot","Lohaghat","Pithoragarh","Ranikhet","Salt","Someshwar"],"Garhwal":["Badrinath","Chaubattakhal","Devprayag","Karanprayag","Kedarnath","Kotdwar","Lansdowne","Narendranagar","Pauri","Ramnagar","Rudraprayag","Srinagar","Tharali","Yamkeshwar"],"Haridwar":["BHEL Ranipur","Bhagwanpur","Dharmpur","Doiwala","Haridwar","Haridwar Rural","Jhabrera","Jwalapur","Khanpur","Laksar","Manglore","Piran Kaliyar","Rishikesh","Roorkee"],"Nainital-Udhamsingh Nagar":["Bajpur","Bhimtal","Gadarpur","Haldwani","Jaspur","Kaladhungi","Kashipur","Khatima","Kichha","Lalkuan","Nainital","Nanakmatta","Rudrapur","Sitarganj"],"Tehri Garhwal":["Chakrata","Dehradun Cantonment","Dhanolti","Gangotri","Ghansali (S.C.)","Mussoorie","Pratapnagar","Purola","Raipur","Rajpur Road","Sahaspur","Tehri","Vikasnagar","Yamunotri"]},"West Bengal":{"Alipurduars":["Alipurduars","Falakata","Kalchini","Kumargram","Madarihat","Nagrakata","Tufanganj"],"Arambag":["Arambag","Chandrakona","Goghat","Haripal","Khanakul","Pursurah","Tarakeswar"],"Asansol":["Asansol Dakshin","Asansol Uttar","Barabani","Jamuria","Kulti","Pandabeswar","Raniganj"],"Baharampur":["Baharampur","Beldanga","Bharatpur","Burwan","Kandi","Naoda","Rejinagar"],"Balurghat":["Balurghat","Gangarampur","Harirampur","Itahar","Kumarganj","Kushmandi","Tapan"],"Bangaon":["Bagda","Bangaon Dakshin","Bangaon Uttar","Gaighata","Haringhata","Kalyani","Swarupnagar"],"Bankura":["Bankura","Chhatna","Raghunathpur","Raipur","Ranibandh","Saltora","Taldangra"],"Barasat":["Ashoknagar","Barasat","Bidhannagar","Deganga","Habra","Madhyamgram","Rajarhat New Town"],"Bardhaman Purba":["Jamalpur","Kalna","Katwa","Memari","Purbasthali Dakshin","Purbasthali Uttar","Raina"],"Bardhaman-Durgapur":["Bhatar","Burdwan Dakshin","Burdwan Uttar","Durgapur Paschim","Durgapur Purba","Galsi","Monteswar"],"Barrackpur":["Amdanga","Barrackpur","Bhatpara","Bijpur","Jagatdal","Naihati","Noapara"],"Basirhat":["Baduria","Basirhat Dakshin","Basirhat Uttar","Haroa","Hingalganj","Minakhan","Sandeshkhali"],"Birbhum":["Dubrajpur","Hansan","Murarai","Nalhati","Rampurhat","Sainthia","Suri"],"Bishnupur":["Barjora","Bishnupur","Indus","Katulpur","Khandaghosh","Onda","Sonamukhi"],"Bolpur":["Ausgram","Bolpur","Ketugram","Labhpur","Mayureswar","Mongalkote","Nanoor"],"Coochbehar":["COOCHBEHAR UTTAR","Cooch Behar Dakshin","Dinhata","Mathabhanga","Natabari","Sitai","Sitalkuchi"],"Darjeeling":["Chopra","Darjeeling","Kalimpong","Kurseong","Matigara-Naxalbari","Phansidewa","Siliguri"],"Diamond harbour":["Bishnupur","Budge Budge","Diamond Harbour","Falta","Maheshtala","Metiaburuz","Satgachhia"],"Dum dum":["Baranagar","Dum Dum","Dum Dum Uttar","Kamarhati","Khardaha","Panihati","Rajarhat Gopalpur"],"Ghatal":["Daspur","Debra","Ghatal","Keshpur","Panskura Paschim","Pingla","Sabang"],"Hooghly":["Balagarh","Chandannagar","Chunchura","Dhanekhali","Pandua","Saptagram","Singur"],"Howrah":["Bally","Howrah Dakshin","Howrah Madhya","Howrah Uttar","Panchla","Sankrail","Shibpur"],"Jadavpur":["Baruipur Paschim","Baruipur Purba","Bhangar","Jadavpur","Sonarpur Dakshin","Sonarpur Uttar","Tollyganj"],"Jalpaiguri":["Dabgram-Fulbari","Dhupguri","Jalpaiguri","Mal","Maynaguri","Mekliganj","Rajganj"],"Jangipur":["Jangipur","Khargram","Lalgola","Nabagram","RaghunathGanj","Sagardighi","Suti"],"Jaynagar":["Basanti","Canning Paschim","Canning Purba","Gosaba","Joynagar","Kultali","Magrahat Purba"],"Jhargram":["Bandwan","Binpur","Garbeta","Gopiballavpur","Jhargram","Nayagram","Salboni"],"Kanthi":["Bhagabanpur","Chandipur","Kanthi Dakshin","Kanthi Uttar","Khejuri","Patashpur","Ramnagar"],"Kolkata Dakshin":["Ballygunge","Behala Paschim","Behala Purba","Bhabanipur","Kasba","Kolkata Port","Rashbehari"],"Kolkata Uttar":["Beleghata","Chowrangee","Entally","Jorasanko","Kashipur-Belgachhia","Maniktola","Shyampukur"],"Krishnanagar":["Chapra","Kaliganj","Krishnanagar Dakshin","Krishnanagar Uttar","Nakashipara","Palashipara","Tehatta"],"Maldaha Dakshin":["Baisnabnagar","Englishbazar","Farakka","Manikchak","Mothabari","Samserganj","Sujapur"],"Maldaha Uttar":["Chanchal","Gazole","Habibpur","Harischandrapur","Malatipur","Maldaha","Ratua"],"Mathurapur":["Kakdwip","Kulpi","Magrahat Paschim","Mandirbazar","Patharpratima","Raidighi","Sagar"],"Medinipur":["Dantan","Egra","Keshiary","Kharagpur","Kharagpur Sadar","Medinipur","Narayangarh"],"Murshidabad":["Bhagabangola","Domkal","Hariharpara","Jalangi","Karimpur","Murshidabad","Raninagar"],"Purulia":["Baghmundi","Balarampur","Joypur","Kashipur","Manbazar","Para","Purulia"],"Raiganj":["Chakulia","Goalpokhar","Hemtabad","Islampur","Kaliaganj","Karandighi","Raiganj"],"Ranaghat":["Chakdaha","Krishnaganj","Nabadwip","Ranaghat Dakshin","Ranaghat Uttar Paschim","Ranaghat Uttar Purba","Santipur"],"Sreerampur":["Champdani","Chanditala","Domjur","Jagatballavpur","Jangipara","Sreerampur","Uttarpara"],"Tamluk":["Haldia","Mahishadal","Moyna","Nandakumar","Nandigram","Panskura Purba","Tamluk"],"Uluberia":["Amta","Bagnan","Shyampur","Udaynarayanpur","Uluberia Dakshin","Uluberia Purba","Uluberia Uttar"]}};


let currentUser         = null;
let selectedCandidateId = null;
let currentElectionId   = null;

// ── Auth guard on page load ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  currentUser = getUser();

  if (currentUser.role === 'ADMIN') { window.location.href = 'admin-panel.html'; return; }

  document.getElementById('user-name').textContent = ' ' + currentUser.name;

  if (currentUser.status === 'PENDING') {
    document.getElementById('pending-banner').style.display = 'flex';
    document.getElementById('loading').style.display = 'none';
    return;
  }
  if (currentUser.status === 'REJECTED') {
    document.getElementById('loading').innerHTML =
      '<i class="fa-solid fa-circle-xmark"></i> Your account has been rejected. Please contact support.';
    return;
  }

  // ── Populate location filter from Aadhaar-verified address ──────────────────
  initLocationFilter();

  // ── Load elections for the voter's Aadhaar address by default ───────────────
  loadElections(currentUser.state, currentUser.district, currentUser.block);
});

// ── Location filter initialisation ───────────────────────────────────────────
function initLocationFilter() {
  const stateSelect    = document.getElementById('filter-state');
  const districtSelect = document.getElementById('filter-district');
  const blockSelect    = document.getElementById('filter-block');

  // Populate state dropdown
  const states = Object.keys(INDIA_HIERARCHY).sort();
  states.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s;
    stateSelect.appendChild(opt);
  });

  // Pre-fill from Aadhaar-verified address (from login response)
  if (currentUser.state) {
    stateSelect.value = currentUser.state;
    populateDistricts(currentUser.state);
    if (currentUser.district) {
      districtSelect.value = currentUser.district;
      populateBlocks(currentUser.state, currentUser.district);
      if (currentUser.block) {
        blockSelect.value = currentUser.block;
      }
    }
  }

  // Cascade: state → district
  stateSelect.addEventListener('change', () => {
    populateDistricts(stateSelect.value);
    blockSelect.innerHTML = '<option value="">— Select Block (AC) —</option>';
  });

  // Cascade: district → block
  districtSelect.addEventListener('change', () => {
    populateBlocks(stateSelect.value, districtSelect.value);
  });
}

function populateDistricts(state) {
  const districtSelect = document.getElementById('filter-district');
  const blockSelect    = document.getElementById('filter-block');

  districtSelect.innerHTML = '<option value="">— Select District (PC) —</option>';
  blockSelect.innerHTML    = '<option value="">— Select Block (AC) —</option>';

  const pcs = INDIA_HIERARCHY[state];
  if (!pcs) return;

  Object.keys(pcs).sort().forEach(pc => {
    const opt = document.createElement('option');
    opt.value = pc;
    opt.textContent = pc;
    districtSelect.appendChild(opt);
  });
}

function populateBlocks(state, district) {
  const blockSelect = document.getElementById('filter-block');
  blockSelect.innerHTML = '<option value="">— Select Block (AC) —</option>';

  const acs = INDIA_HIERARCHY[state]?.[district];
  if (!acs) return;

  acs.sort().forEach(ac => {
    const opt = document.createElement('option');
    opt.value = ac;
    opt.textContent = ac;
    blockSelect.appendChild(opt);
  });
}

// ── "Find Elections" button handler ──────────────────────────────────────────
window.findElections = function () {
  const state    = document.getElementById('filter-state').value;
  const district = document.getElementById('filter-district').value;
  const block    = document.getElementById('filter-block').value;

  document.getElementById('elections-list').innerHTML = '';
  document.getElementById('no-elections').style.display = 'none';
  document.getElementById('loading').style.display     = 'block';

  loadElections(state || null, district || null, block || null);
};

// ── Load elections from API ───────────────────────────────────────────────────
async function loadElections(state, district, block) {
  const loadingEl = document.getElementById('loading');
  const noEl      = document.getElementById('no-elections');
  const listEl    = document.getElementById('elections-list');

  try {
    let url = '/elections';
    const params = new URLSearchParams();
    if (state)    params.set('state',    state);
    if (district) params.set('district', district);
    if (block)    params.set('block',    block);
    if ([...params].length) url += '?' + params.toString();

    const res       = await apiFetch(url);
    const elections = res.data || [];

    loadingEl.style.display = 'none';

    if (elections.length === 0) { noEl.style.display = 'block'; return; }

    listEl.innerHTML = '';

    elections.forEach(election => renderElectionCard(election, listEl));

  } catch (err) {
    if (err.message.toLowerCase().includes('401') || err.message.toLowerCase().includes('unauthorized')) {
      logoutUser(); return;
    }
    loadingEl.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Error: ' + err.message;
  }
}

// ── Render a single election card ─────────────────────────────────────────────
function renderElectionCard(election, container) {
  const hasVoted  = election.hasVoted;
  const canVote   = election.canVote;
  const status    = election.status; // ACTIVE | UPCOMING | ENDED

  const statusBadge = hasVoted
    ? `<span class="election-badge badge-voted"><i class="fa-solid fa-circle-check"></i> Voted</span>`
    : status === 'ACTIVE'
      ? `<span class="election-badge badge-active"><i class="fa-solid fa-circle fa-xs" style="color:#10b981"></i> Active</span>`
      : status === 'UPCOMING'
        ? `<span class="election-badge badge-upcoming"><i class="fa-solid fa-clock"></i> Upcoming</span>`
        : `<span class="election-badge badge-ended"><i class="fa-solid fa-flag-checkered"></i> Ended</span>`;

  const locationLine = election.type === 'national'
    ? `<i class="fa-solid fa-flag"></i> <strong>National Election</strong>`
    : `<i class="fa-solid fa-map-location-dot"></i>
       <strong>${election.state}</strong>
       ${election.level === 'MP'  ? ` &bull; PC: ${election.district}` : ''}
       ${election.level === 'MLA' ? ` &bull; PC: ${election.district} &bull; AC: ${election.block}` : ''}`;

  // View-only badge shown when voter's address doesn't match (canVote = false)
  const viewOnlyBadge = !canVote && !hasVoted
    ? `<span class="view-only-badge" title="Your Aadhaar address does not match this election area">
         👁️ View Only
       </span>`
    : '';

  let actionBtn = '';
  if (hasVoted) {
    actionBtn = `<button class="btn btn-outline btn-full" onclick="window.location.href='results.html'">
                   <i class="fa-solid fa-chart-pie"></i> View Results
                 </button>`;
  } else if (status === 'ACTIVE') {
    if (canVote) {
      actionBtn = `<button class="btn btn-primary btn-full"
                     onclick="openVoteModal(${election.id}, '${election.title.replace(/'/g, "\\'")}')">
                     <i class="fa-solid fa-vote-yea"></i> Vote Now
                   </button>`;
    } else {
      actionBtn = `<button class="btn btn-outline btn-full" disabled
                     title="Your Aadhaar address does not match this election area">
                     <i class="fa-solid fa-lock"></i> Not Eligible to Vote
                   </button>`;
    }
  } else if (status === 'UPCOMING') {
    actionBtn = `<button class="btn btn-outline btn-full" disabled>
                   <i class="fa-solid fa-hourglass-start"></i> Voting Not Yet Open
                 </button>`;
  } else {
    actionBtn = `<button class="btn btn-outline btn-full" onclick="window.location.href='results.html'">
                   <i class="fa-solid fa-chart-pie"></i> View Results
                 </button>`;
  }

  const card = document.createElement('div');
  card.className = 'election-card' + (status === 'ENDED' ? ' election-card--ended' : '');
  card.innerHTML = `
    <div class="election-card-header">
      ${statusBadge}
      ${viewOnlyBadge}
    </div>
    <h3>${election.title}</h3>
    <p class="election-desc">${election.description || 'Cast your vote for this election.'}</p>
    <div class="election-meta">
      ${locationLine}
      &nbsp;|&nbsp;
      <i class="fa-regular fa-clock"></i>
      ${status === 'UPCOMING'
        ? 'Starts: ' + new Date(election.startTime).toLocaleString()
        : 'Ends: '   + new Date(election.endTime).toLocaleString()}
    </div>
    <div class="election-card-footer">
      ${actionBtn}
    </div>`;

  container.appendChild(card);
}

// ── Open vote modal ───────────────────────────────────────────────────────────
window.openVoteModal = async function (electionId, title) {
  currentElectionId   = electionId;
  selectedCandidateId = null;

  document.getElementById('modal-election-title').textContent = title;
  document.getElementById('vote-error').style.display         = 'none';
  document.getElementById('vote-modal').style.display         = 'flex';
  document.getElementById('candidates-list').innerHTML        =
    '<p><i class="fa-solid fa-spinner fa-spin"></i> Loading candidates...</p>';

  await loadCandidatesInModal(electionId);
};

// ── Load candidates ───────────────────────────────────────────────────────────
async function loadCandidatesInModal(electionId) {
  const candidatesList = document.getElementById('candidates-list');

  try {
    const res        = await apiFetch(`/elections/${electionId}`);
    const election   = res.data;
    const candidates = election.candidates || [];

    candidatesList.innerHTML = '';

    if (candidates.length === 0) {
      candidatesList.innerHTML = '<p style="color:var(--text-muted)">No candidates registered yet.</p>';
      return;
    }

    candidates.forEach(c => {
      const div     = document.createElement('div');
      div.className = 'candidate-option';
      div.id        = 'candidate-' + c.id;
      div.innerHTML = `
        <div class="candidate-avatar" id="avatar-${c.id}">
          ${c.symbolImage
            ? `<img src="${c.symbolImage}" style="width:100%;height:100%;object-fit:contain;border-radius:50%;" />`
            : c.name.charAt(0).toUpperCase()}
        </div>
        <div class="candidate-info">
          <strong>${c.name}</strong>
          <span>${c.party || 'Independent'}</span>
        </div>
        <div class="candidate-radio" id="radio-${c.id}"></div>`;
      div.onclick = () => selectCandidate(c.id);
      candidatesList.appendChild(div);
    });

  } catch (err) {
    candidatesList.innerHTML = '<p style="color:var(--danger)">Failed to load candidates.</p>';
  }
}

window.selectCandidate = function (id) {
  document.querySelectorAll('.candidate-option').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('[id^="radio-"]').forEach(el => el.innerHTML = '');
  document.getElementById('candidate-' + id).classList.add('selected');
  document.getElementById('radio-' + id).innerHTML = '<i class="fa-solid fa-circle-check" style="color:var(--primary)"></i>';
  selectedCandidateId = id;
};

// ── Submit vote ───────────────────────────────────────────────────────────────
window.submitVote = async function () {
  const errorEl = document.getElementById('vote-error');

  if (!selectedCandidateId) {
    errorEl.textContent = 'Please select a candidate before submitting.';
    errorEl.style.display = 'block';
    return;
  }

  const btn = document.getElementById('vote-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
  btn.disabled  = true;

  try {
    await apiFetch('/votes', {
      method: 'POST',
      body: JSON.stringify({
        electionId:  currentElectionId,
        candidateId: selectedCandidateId
      })
    });

    closeModal();

    // Show success toast
    showToast('✅ Vote submitted! Thank you for voting.');

    // Reload the election cards so hasVoted is reflected
    const state    = document.getElementById('filter-state')?.value    || currentUser.state;
    const district = document.getElementById('filter-district')?.value || currentUser.district;
    const block    = document.getElementById('filter-block')?.value    || currentUser.block;
    loadElections(state, district, block);

  } catch (err) {
    errorEl.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + (err.message || 'Vote failed.');
    errorEl.style.display = 'block';
    btn.innerHTML = '<i class="fa-solid fa-check-to-slot"></i> Submit Vote';
    btn.disabled  = false;
  }
};

// ── Close modal ───────────────────────────────────────────────────────────────
window.closeModal = () => {
  selectedCandidateId = null;
  document.getElementById('vote-modal').style.display = 'none';
};

// ── Toast notification ────────────────────────────────────────────────────────
function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('toast-show'), 10);
  setTimeout(() => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}
