/// Ghana Constituencies and Members of Parliament Data
/// Last Updated: January 2026
/// Source: 9th Parliament of the Fourth Republic of Ghana

class Constituency {
  final String name;
  final String mp;
  final String party;

  const Constituency({
    required this.name,
    required this.mp,
    required this.party,
  });

  Map<String, dynamic> toMap() {
    return {'name': name, 'mp': mp, 'party': party};
  }

  factory Constituency.fromMap(Map<String, dynamic> map) {
    return Constituency(
      name: map['name'] ?? '',
      mp: map['mp'] ?? '',
      party: map['party'] ?? '',
    );
  }
}

/// Region coordinates (latitude, longitude) for map centering
class RegionCoordinates {
  final double latitude;
  final double longitude;
  final double zoom;

  const RegionCoordinates({
    required this.latitude,
    required this.longitude,
    this.zoom = 9.0,
  });

  /// Get coordinates for a region by name
  static RegionCoordinates? getCoordinates(String regionName) {
    return _regionCoordinates[regionName];
  }

  /// All 16 regions with their center coordinates
  static const Map<String, RegionCoordinates> _regionCoordinates = {
    'Ahafo Region': RegionCoordinates(
      latitude: 7.0833,
      longitude: -2.3833,
      zoom: 9.5,
    ),
    'Ashanti Region': RegionCoordinates(
      latitude: 6.7470,
      longitude: -1.5209,
      zoom: 8.5,
    ),
    'Bono Region': RegionCoordinates(
      latitude: 7.5000,
      longitude: -2.5000,
      zoom: 9.0,
    ),
    'Bono East Region': RegionCoordinates(
      latitude: 7.7500,
      longitude: -1.0500,
      zoom: 9.0,
    ),
    'Central Region': RegionCoordinates(
      latitude: 5.5000,
      longitude: -1.0000,
      zoom: 9.0,
    ),
    'Eastern Region': RegionCoordinates(
      latitude: 6.5000,
      longitude: -0.5000,
      zoom: 8.5,
    ),
    'Greater Accra Region': RegionCoordinates(
      latitude: 5.6037,
      longitude: -0.1870,
      zoom: 10.0,
    ),
    'Northern Region': RegionCoordinates(
      latitude: 9.5000,
      longitude: -0.5000,
      zoom: 8.5,
    ),
    'North East Region': RegionCoordinates(
      latitude: 10.5000,
      longitude: -0.2500,
      zoom: 9.5,
    ),
    'Oti Region': RegionCoordinates(
      latitude: 7.5000,
      longitude: 0.3000,
      zoom: 9.0,
    ),
    'Savannah Region': RegionCoordinates(
      latitude: 9.0000,
      longitude: -1.8000,
      zoom: 8.5,
    ),
    'Upper East Region': RegionCoordinates(
      latitude: 10.7000,
      longitude: -0.9820,
      zoom: 9.0,
    ),
    'Upper West Region': RegionCoordinates(
      latitude: 10.2500,
      longitude: -2.1500,
      zoom: 9.0,
    ),
    'Volta Region': RegionCoordinates(
      latitude: 6.6000,
      longitude: 0.4500,
      zoom: 9.0,
    ),
    'Western Region': RegionCoordinates(
      latitude: 5.0000,
      longitude: -1.8500,
      zoom: 9.0,
    ),
    'Western North Region': RegionCoordinates(
      latitude: 6.3000,
      longitude: -2.4000,
      zoom: 9.0,
    ),
  };
}

class Region {
  final String name;
  final List<Constituency> constituencies;

  const Region({required this.name, required this.constituencies});

  int get seatCount => constituencies.length;

  /// Get the center coordinates for this region
  RegionCoordinates? get coordinates => RegionCoordinates.getCoordinates(name);

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'constituencies': constituencies.map((c) => c.toMap()).toList(),
    };
  }
}

/// All 16 Regions of Ghana with their Constituencies and MPs
class GhanaConstituencies {
  static const List<Region> regions = [
    // Ahafo Region - 6 seats
    Region(
      name: 'Ahafo Region',
      constituencies: [
        Constituency(
          name: 'Asunafo North',
          mp: 'Mohammed Haruna',
          party: 'NDC',
        ),
        Constituency(name: 'Asunafo South', mp: 'Eric Opoku', party: 'NDC'),
        Constituency(
          name: 'Asutifi North',
          mp: 'Ebenezer Kwaku Addo',
          party: 'NDC',
        ),
        Constituency(name: 'Asutifi South', mp: 'Collins Dauda', party: 'NDC'),
        Constituency(name: 'Tano North', mp: 'Gideon Boako', party: 'NPP'),
        Constituency(name: 'Tano South', mp: 'Charles Asiedu', party: 'NDC'),
      ],
    ),

    // Ashanti Region - 47 seats
    Region(
      name: 'Ashanti Region',
      constituencies: [
        Constituency(
          name: 'Adansi-Akrofuom',
          mp: 'Joseph Azumah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Adansi-Asokwa',
          mp: 'Godwin Animli Dzogbazi-Dorani',
          party: 'NDC',
        ),
        Constituency(
          name: 'Afigya Kwabre North',
          mp: 'Collins Adomako-Mensah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Afigya Kwabre South',
          mp: 'Damata Ama Appianimaa Salam',
          party: 'NPP',
        ),
        Constituency(
          name: 'Afigya Sekyere East',
          mp: 'Mavis Nkansah Boadu',
          party: 'NPP',
        ),
        Constituency(
          name: 'Ahafo Ano North',
          mp: 'Eric Nana Agyemang-Prempeh',
          party: 'NPP',
        ),
        Constituency(
          name: 'Ahafo Ano South East',
          mp: 'Yakubu Mohammed',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ahafo Ano South West',
          mp: 'Elvis Osei Mensah Dapaah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Asante-Akim Central',
          mp: 'Kwame Anyimadu-Antwi',
          party: 'NPP',
        ),
        Constituency(
          name: 'Asante-Akim North',
          mp: 'Ohene Kwame Frimpong',
          party: 'IND',
        ),
        Constituency(
          name: 'Asante-Akim South',
          mp: 'Kwaku Asante-Boateng',
          party: 'NPP',
        ),
        Constituency(
          name: 'Asawase',
          mp: 'Mubarak Mohammed Muntaka',
          party: 'NDC',
        ),
        Constituency(name: 'Asokwa', mp: 'Patricia Appiagyei', party: 'NPP'),
        Constituency(
          name: 'Atwima-Kwanwoma',
          mp: 'Kofi Amankwa-Manu',
          party: 'NPP',
        ),
        Constituency(
          name: 'Atwima-Mponua',
          mp: 'Seth Osei-Akoto',
          party: 'NPP',
        ),
        Constituency(
          name: 'Atwima-Nwabiagya North',
          mp: 'Frank Yeboah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Atwima-Nwabiagya South',
          mp: 'Shirley Kyei',
          party: 'NPP',
        ),
        Constituency(
          name: 'Bantama',
          mp: 'Francis Asenso-Boakye',
          party: 'NPP',
        ),
        Constituency(name: 'Bekwai', mp: 'Ralph Poku-Adusei', party: 'NPP'),
        Constituency(
          name: 'Bosome-Freho',
          mp: 'Nana Asafo-Adjei Ayeh',
          party: 'NPP',
        ),
        Constituency(name: 'Bosomtwe', mp: 'Yaw Osei Adutwum', party: 'NPP'),
        Constituency(
          name: 'Effiduase-Asokore',
          mp: 'Nana Ayew Afriyie',
          party: 'NPP',
        ),
        Constituency(name: 'Ejisu', mp: 'Kwabena Boateng', party: 'NPP'),
        Constituency(
          name: 'Ejura-Sekyedumase',
          mp: 'Muhammad Bawah Braimah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Fomena (Adansi North)',
          mp: 'Andrew Asiamah Amoako',
          party: 'NPP',
        ),
        Constituency(
          name: 'Juaben',
          mp: 'Francis Kwabena B Owusu-Akyaw',
          party: 'NPP',
        ),
        Constituency(name: 'Kumawu', mp: 'Ernest Yaw Anim', party: 'NPP'),
        Constituency(
          name: 'Kwabre East',
          mp: 'Onyina-Acheampong Akwasi Gyamfi',
          party: 'NPP',
        ),
        Constituency(name: 'Kwadaso', mp: 'Kingsley Nyarko', party: 'NPP'),
        Constituency(
          name: 'Mampong',
          mp: 'Kwaku Ampratwum-Sarpong',
          party: 'NPP',
        ),
        Constituency(name: 'Manhyia North', mp: 'Akwasi Konadu', party: 'NPP'),
        Constituency(
          name: 'Manhyia South',
          mp: 'Nana Agyei Baffour Awuah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Manso Edubia',
          mp: 'Frimpong Yaw Addo',
          party: 'NPP',
        ),
        Constituency(
          name: 'Manso Nkwanta',
          mp: 'Tweneboa Kodua Fokuo',
          party: 'NPP',
        ),
        Constituency(
          name: 'New Edubease',
          mp: 'Adams Abdul Salam',
          party: 'NDC',
        ),
        Constituency(name: 'Nhyiaeso', mp: 'Stephen Amoah', party: 'NPP'),
        Constituency(
          name: 'Nsuta-Kwamang-Beposo',
          mp: 'Adelaide Ntim',
          party: 'NPP',
        ),
        Constituency(
          name: 'Obuasi East',
          mp: 'Patrick Boakye-Yiadom',
          party: 'NPP',
        ),
        Constituency(
          name: 'Obuasi West',
          mp: 'Kwaku Agyemang Kwarteng',
          party: 'NPP',
        ),
        Constituency(name: 'Odotobri', mp: 'Anthony Mmieh', party: 'NPP'),
        Constituency(
          name: 'Offinso North',
          mp: 'Fred Kyei Asamoah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Offinso South',
          mp: 'Isaac Yaw Opoku',
          party: 'NPP',
        ),
        Constituency(
          name: 'Oforikrom',
          mp: 'Michael Kwasi Aidoo',
          party: 'NPP',
        ),
        Constituency(
          name: 'Old Tafo',
          mp: 'Vincent Ekow Assafuah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Sekyere Afram Plains',
          mp: 'Nasira Afrah Gyekye',
          party: 'NDC',
        ),
        Constituency(name: 'Suame', mp: 'John Darko', party: 'NPP'),
        Constituency(name: 'Subin', mp: 'Kofi Obiri Yeboah', party: 'NPP'),
      ],
    ),

    // Bono Region - 12 seats
    Region(
      name: 'Bono Region',
      constituencies: [
        Constituency(name: 'Banda Ahenkro', mp: 'Ahmed Ibrahim', party: 'NDC'),
        Constituency(
          name: 'Berekum East',
          mp: 'Simon Ampaabeng Kyeremeh',
          party: 'NDC',
        ),
        Constituency(
          name: 'Berekum West',
          mp: 'Dickson Kyere-Duah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Dormaa Central',
          mp: 'John Kwame Adu Jack',
          party: 'NDC',
        ),
        Constituency(
          name: 'Dormaa East',
          mp: 'Rachel Amma Owusuah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Dormaa West',
          mp: 'Vincent Oppong Asamoah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Jaman North',
          mp: 'Frederick Yaw Ahenkwah',
          party: 'NDC',
        ),
        Constituency(name: 'Jaman South', mp: 'Kwadwo Damoah', party: 'NPP'),
        Constituency(name: 'Sunyani East', mp: 'Seid Mubarak', party: 'NDC'),
        Constituency(
          name: 'Sunyani West',
          mp: 'Millicent Yeboah Amankwah',
          party: 'NDC',
        ),
        Constituency(name: 'Tain', mp: 'Adama Sulemana', party: 'NDC'),
        Constituency(name: 'Wenchi', mp: 'Haruna Seidu', party: 'NDC'),
      ],
    ),

    // Bono East Region - 11 seats
    Region(
      name: 'Bono East Region',
      constituencies: [
        Constituency(name: 'Atebubu-Amantin', mp: 'Sanja Nanja', party: 'NDC'),
        Constituency(
          name: 'Kintampo North',
          mp: 'Joseph Kwame Kumah',
          party: 'NDC',
        ),
        Constituency(name: 'Kintampo South', mp: 'Felicia Adjei', party: 'NDC'),
        Constituency(
          name: 'Nkoranza North',
          mp: 'Joseph Kwasi Mensah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Nkoranza South',
          mp: 'Emmanuel Kwadwo Agyekum',
          party: 'NDC',
        ),
        Constituency(name: 'Pru East', mp: 'Emmanuel Kwaku Boam', party: 'NDC'),
        Constituency(
          name: 'Pru West',
          mp: 'Emmanuel Kofi Ntekuni',
          party: 'NDC',
        ),
        Constituency(name: 'Sene East', mp: 'Dominic Napare', party: 'NDC'),
        Constituency(
          name: 'Sene West',
          mp: 'Kwame Twumasi Ampofo',
          party: 'NDC',
        ),
        Constituency(
          name: 'Techiman North',
          mp: 'Elizabeth Ofosu-Adjare',
          party: 'NDC',
        ),
        Constituency(
          name: 'Techiman South',
          mp: 'Martin Kwaku Adjei-Mensah Korsah',
          party: 'NPP',
        ),
      ],
    ),

    // Central Region - 23 seats
    Region(
      name: 'Central Region',
      constituencies: [
        Constituency(
          name: 'Abura-Asebu-Kwamankese',
          mp: 'Felix Kwakye Ofosu',
          party: 'NDC',
        ),
        Constituency(
          name: 'Agona East',
          mp: 'Queenstar Pokua Sawyerr',
          party: 'NDC',
        ),
        Constituency(
          name: 'Agona West',
          mp: 'Ernestina Ofori Dangbey',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ajumako-Enyan-Essiam',
          mp: 'Cassiel Ato Baah Forson',
          party: 'NDC',
        ),
        Constituency(
          name: 'Asikuma-Odoben-Brakwa',
          mp: 'Alhassan Kobina Ghansah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Assin Central',
          mp: 'Nurien Shaibu Migyimah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Assin North',
          mp: 'James Gyakye Quayson',
          party: 'NDC',
        ),
        Constituency(
          name: 'Assin South',
          mp: 'John Ntim Fordjour',
          party: 'NPP',
        ),
        Constituency(
          name: 'Awutu-Senya East',
          mp: 'Phillis Naa Koryoo Okunor',
          party: 'NDC',
        ),
        Constituency(
          name: 'Awutu-Senya West',
          mp: 'Gizella Akushika Tetteh-Agbotui',
          party: 'NDC',
        ),
        Constituency(
          name: 'Cape Coast North',
          mp: 'Kwamena Minta Nyarku',
          party: 'NDC',
        ),
        Constituency(
          name: 'Cape Coast South',
          mp: 'Kweku George Ricketts-Hagan',
          party: 'NDC',
        ),
        Constituency(
          name: 'Effutu',
          mp: 'Alexander Kwamina Afenyo-Markin',
          party: 'NPP',
        ),
        Constituency(name: 'Ekumfi', mp: 'Ekow Othniel Kwainoe', party: 'NDC'),
        Constituency(
          name: 'Gomoa Central',
          mp: 'Kwame Asare Obeng',
          party: 'IND',
        ),
        Constituency(
          name: 'Gomoa East',
          mp: 'Desmond De-Graft Paitoo',
          party: 'NDC',
        ),
        Constituency(
          name: 'Gomoa West',
          mp: 'Richard Gyan Mensah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Hemang Lower Denkyira',
          mp: 'Lawrence Agyinsam',
          party: 'NPP',
        ),
        Constituency(
          name: 'Komenda-Edina-Eguafo-Abirem',
          mp: 'Samuel Atta Mills',
          party: 'NDC',
        ),
        Constituency(
          name: 'Mfantseman',
          mp: 'Ebenezer Prince Arhin',
          party: 'NDC',
        ),
        Constituency(
          name: 'Twifo-Atii Morkwaa',
          mp: 'David Theophilus Dominic Vondee',
          party: 'NDC',
        ),
        Constituency(
          name: 'Upper Denkyira East',
          mp: 'Emelia Ankomah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Upper Denkyira West',
          mp: 'Rudolf Amoako-Gyampah',
          party: 'NPP',
        ),
      ],
    ),

    // Eastern Region - 33 seats
    Region(
      name: 'Eastern Region',
      constituencies: [
        Constituency(name: 'Abetifi', mp: 'Bryan Acheampong', party: 'NPP'),
        Constituency(
          name: 'Abirem',
          mp: 'Charles Asuako Owiredu',
          party: 'NPP',
        ),
        Constituency(
          name: 'Abuakwa North',
          mp: 'Nana Ampaw Kwame Addo Frempong',
          party: 'NPP',
        ),
        Constituency(
          name: 'Abuakwa South',
          mp: 'Kingsley Agyemang',
          party: 'NPP',
        ),
        Constituency(name: 'Achiase', mp: 'Kofi Ahenkorah Marfo', party: 'NPP'),
        Constituency(
          name: 'Afram Plains North',
          mp: 'Worlase Kpeli',
          party: 'IND',
        ),
        Constituency(
          name: 'Afram Plains South',
          mp: 'Joseph Appiah Boateng',
          party: 'NDC',
        ),
        Constituency(
          name: 'Akim Oda',
          mp: 'Alexander Akwasi Acquah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Akim Swedru',
          mp: 'Kennedy Osei Nyarko',
          party: 'NPP',
        ),
        Constituency(name: 'Akropong', mp: 'Sammi Awuku', party: 'NPP'),
        Constituency(
          name: 'Akwapim South',
          mp: 'Lawrencia Dziwornu',
          party: 'NDC',
        ),
        Constituency(name: 'Akwatia', mp: 'Bernard Baidoo', party: 'NDC'),
        Constituency(
          name: 'Asene-Akroso-Manso',
          mp: 'George Kwame Aboagye',
          party: 'NPP',
        ),
        Constituency(
          name: 'Asuogyaman',
          mp: 'Thomas Nyarko Ampem',
          party: 'NDC',
        ),
        Constituency(name: 'Atiwa East', mp: 'Abena Osei Asare', party: 'NPP'),
        Constituency(
          name: 'Atiwa West',
          mp: 'Laurette Korkor Asante',
          party: 'NPP',
        ),
        Constituency(name: 'Ayensuano', mp: 'Ida Adjoa Asiedu', party: 'NPP'),
        Constituency(
          name: 'Fanteakwa North',
          mp: 'Kwame Appiah Kodua',
          party: 'NPP',
        ),
        Constituency(
          name: 'Fanteakwa South',
          mp: 'Duke Ofori-Atta',
          party: 'NPP',
        ),
        Constituency(name: 'Kade', mp: 'Alexander Agyare', party: 'NPP'),
        Constituency(
          name: 'Lower Manya Krobo',
          mp: 'Ebenezer Okletey Terlabi',
          party: 'NDC',
        ),
        Constituency(
          name: 'Lower West Akim',
          mp: 'Owen Kwame Frimpong',
          party: 'NDC',
        ),
        Constituency(name: 'Mpraeso', mp: 'Davis Ansah Opoku', party: 'NPP'),
        Constituency(
          name: 'New Juaben North',
          mp: 'Nana Osei-Adjei',
          party: 'NPP',
        ),
        Constituency(
          name: 'New Juaben South',
          mp: 'Michael Okyere Baafi',
          party: 'NPP',
        ),
        Constituency(name: 'Nkawkaw', mp: 'Joseph Frempong', party: 'NPP'),
        Constituency(
          name: 'Nsawam Adoagyiri',
          mp: 'Frank Annoh Dompreh',
          party: 'NPP',
        ),
        Constituency(
          name: 'Ofoase-Ayirebi',
          mp: 'Kojo Oppong Nkrumah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Okere',
          mp: 'Daniel Nana Addo Kenneth',
          party: 'NPP',
        ),
        Constituency(name: 'Suhum', mp: 'Frank Asiedu Bekoe', party: 'NPP'),
        Constituency(
          name: 'Upper Manya Krobo',
          mp: 'Bismark Tetteh Nyarko',
          party: 'NDC',
        ),
        Constituency(
          name: 'Upper West Akim',
          mp: 'Emmanuel Drah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Yilo Krobo',
          mp: 'Albert Tetteh Nyakotey',
          party: 'NDC',
        ),
      ],
    ),

    // Greater Accra Region - 34 seats
    Region(
      name: 'Greater Accra Region',
      constituencies: [
        Constituency(
          name: 'Ablekuma Central',
          mp: 'Dan Abdul-latif',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ablekuma North',
          mp: 'Ewurabena Aubynn',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ablekuma South',
          mp: 'Alfred Okoe Vanderpuije',
          party: 'NDC',
        ),
        Constituency(name: 'Ablekuma West', mp: 'Kweku Addo', party: 'NDC'),
        Constituency(
          name: 'Ada',
          mp: 'Comfort Doyoe Cudjoe-Ghansah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Adenta',
          mp: 'Mohammed Adamu Ramadan',
          party: 'NDC',
        ),
        Constituency(name: 'Amasaman', mp: 'Sedem Kweku Afenyo', party: 'NDC'),
        Constituency(
          name: 'Anyaa-Sowutuom',
          mp: 'Emmanuel Tobin',
          party: 'NPP',
        ),
        Constituency(
          name: 'Ashaiman',
          mp: 'Ernest Henry Norgbey',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ayawaso Central',
          mp: 'Abdul Rauf Tongym Tubazu',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ayawaso East',
          mp: 'Naser Toure Mahama',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ayawaso North',
          mp: 'Yussif Issaka Jajah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ayawaso West Wuogon',
          mp: 'John Dumelo',
          party: 'NDC',
        ),
        Constituency(
          name: 'Bortianor-Ngleshie-Amanfro',
          mp: 'Felix Akwetey Okle',
          party: 'NDC',
        ),
        Constituency(
          name: 'Dade Kotopon',
          mp: 'Rita Naa Odoley Sowah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Dome Kwabenya',
          mp: 'Faustina Elikplim Akurugu',
          party: 'NDC',
        ),
        Constituency(
          name: 'Domeabra-Obom',
          mp: 'Isaac Awuku Yibor',
          party: 'NDC',
        ),
        Constituency(
          name: 'Korle Klottey',
          mp: 'Zanetor Agyeman-Rawlings',
          party: 'NDC',
        ),
        Constituency(
          name: 'Kpone-Katamanso',
          mp: 'Joseph Akuerteh Tettey',
          party: 'NDC',
        ),
        Constituency(name: 'Krowor', mp: 'Agnes Naa Momo Lartey', party: 'NDC'),
        Constituency(
          name: 'Ledzokuku',
          mp: 'Benjamin Narteh Ayiku',
          party: 'NDC',
        ),
        Constituency(
          name: 'Madina',
          mp: 'Francis-Xavier Kojo Sosu',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ningo-Prampram',
          mp: 'Samuel George Nartey',
          party: 'NDC',
        ),
        Constituency(
          name: 'Odododiodio',
          mp: 'Alfred Nii Kotei Ashie',
          party: 'NDC',
        ),
        Constituency(
          name: 'Okaikwei Central',
          mp: 'Patrick Yaw Boamah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Okaikwei North',
          mp: 'Theresa Lardi Awuni',
          party: 'NDC',
        ),
        Constituency(
          name: 'Okaikwei South',
          mp: 'Ernest Adomako',
          party: 'NDC',
        ),
        Constituency(name: 'Sege', mp: 'Daniel Keshi Bessey', party: 'NDC'),
        Constituency(
          name: 'Shai-Osudoku',
          mp: 'Linda Obenewaa Akweley Ocloo',
          party: 'NDC',
        ),
        Constituency(name: 'Tema Central', mp: 'Charles Forson', party: 'NPP'),
        Constituency(
          name: 'Tema East',
          mp: 'Isaac Ashai Odamtten',
          party: 'NDC',
        ),
        Constituency(name: 'Tema West', mp: 'James Enu', party: 'NDC'),
        Constituency(name: 'Trobu', mp: 'Gloria Owusu', party: 'NPP'),
        Constituency(
          name: 'Weija Gbawe',
          mp: 'Jerry Ahmed Shaib',
          party: 'NPP',
        ),
      ],
    ),

    // Northern Region - 18 seats
    Region(
      name: 'Northern Region',
      constituencies: [
        Constituency(
          name: 'Bimbilla',
          mp: 'Dominic Aduna Bingab Nitiwul',
          party: 'NPP',
        ),
        Constituency(name: 'Gushegu', mp: 'Alhassan S. Tampuli', party: 'NPP'),
        Constituency(name: 'Karaga', mp: 'Mohammed Amin Adam', party: 'NPP'),
        Constituency(name: 'Kpandai', mp: 'Matthew Nyindam', party: 'NPP'),
        Constituency(name: 'Kumbungu', mp: 'Hamza Adam', party: 'NDC'),
        Constituency(name: 'Mion', mp: 'Misbahu Mahama Adams', party: 'NDC'),
        Constituency(
          name: 'Nanton',
          mp: 'Abdul-Khaliq Mohammed Sherif',
          party: 'NDC',
        ),
        Constituency(name: 'Saboba', mp: 'Joseph Bukari Nikpe', party: 'NDC'),
        Constituency(name: 'Sagnarigu', mp: 'Attah Issah', party: 'NDC'),
        Constituency(name: 'Savelugu', mp: 'Abdul Aziz Fatahiya', party: 'NPP'),
        Constituency(
          name: 'Tamale Central',
          mp: 'Ibrahim Murtala Muhammed',
          party: 'NDC',
        ),
        Constituency(
          name: 'Tamale North',
          mp: 'Suhuyini Alhassan Sayibu',
          party: 'NDC',
        ),
        Constituency(name: 'Tamale South', mp: 'Haruna Iddrisu', party: 'NDC'),
        Constituency(
          name: 'Tatale-Sanguli',
          mp: 'Ntebe Ayo William',
          party: 'NDC',
        ),
        Constituency(name: 'Tolon', mp: 'Habib Iddrisu', party: 'NPP'),
        Constituency(name: 'Wulensi', mp: 'Stanley Yaw Nandaya', party: 'IND'),
        Constituency(name: 'Yendi', mp: 'Alhassan Abdul-Fatawu', party: 'NDC'),
        Constituency(name: 'Zabzugu', mp: 'Alhassan Umar', party: 'NDC'),
      ],
    ),

    // North East Region - 6 seats
    Region(
      name: 'North East Region',
      constituencies: [
        Constituency(
          name: 'Bunkpurugu',
          mp: 'Bandim Abed-Nego Azumah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Chereponi',
          mp: 'Seidu Alhassan Alajor',
          party: 'NDC',
        ),
        Constituency(
          name: 'Nalerigu Gambaga',
          mp: 'Nurideen Mumuni Muhammed',
          party: 'NPP',
        ),
        Constituency(
          name: 'Walewale',
          mp: 'Mahama Tiah Abdul-Kabiru',
          party: 'NPP',
        ),
        Constituency(
          name: 'Yagaba-Kubori (Walewale West)',
          mp: 'Mustapha Ussif',
          party: 'NPP',
        ),
        Constituency(name: 'Yunyoo', mp: 'Alhassan Sulemana', party: 'NDC'),
      ],
    ),

    // Oti Region - 9 seats
    Region(
      name: 'Oti Region',
      constituencies: [
        Constituency(name: 'Akan', mp: 'Yao Gomado', party: 'NDC'),
        Constituency(name: 'Biakoye', mp: 'Jean-Marie Formadi', party: 'NDC'),
        Constituency(name: 'Buem', mp: 'Iddie Kofi Adams', party: 'NDC'),
        Constituency(name: 'Guan', mp: 'Fred Kwesi Agbenyo', party: 'NDC'),
        Constituency(
          name: 'Krachi East',
          mp: 'Nelson Kofi Djabab',
          party: 'NDC',
        ),
        Constituency(
          name: 'Krachi Nchumuru',
          mp: 'Solomon Kuyon',
          party: 'NDC',
        ),
        Constituency(
          name: 'Krachi West',
          mp: 'Helen Adjoa Ntoso',
          party: 'NDC',
        ),
        Constituency(name: 'Nkwanta North', mp: 'John Oti Bless', party: 'NDC'),
        Constituency(name: 'Nkwanta South', mp: 'Geoffrey Kini', party: 'NDC'),
      ],
    ),

    // Savannah Region - 7 seats
    Region(
      name: 'Savannah Region',
      constituencies: [
        Constituency(name: 'Bole Bamboi', mp: 'Yusif Sulemana', party: 'NDC'),
        Constituency(
          name: 'Daboya-Mankarigu',
          mp: 'Shaibu Mahama',
          party: 'NDC',
        ),
        Constituency(name: 'Damango', mp: 'Samuel Abu Jinapor', party: 'NPP'),
        Constituency(name: 'Salaga North', mp: 'Alhassan Mumuni', party: 'NDC'),
        Constituency(
          name: 'Salaga South',
          mp: 'Zuwera Mohammed Ibrahimah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Sawla-Tuna-Kalba',
          mp: 'Andrew Dari Chiwetey',
          party: 'NDC',
        ),
        Constituency(
          name: 'Yapei-Kusawgu',
          mp: 'John Abdulai Jinapor',
          party: 'NDC',
        ),
      ],
    ),

    // Upper East Region - 15 seats
    Region(
      name: 'Upper East Region',
      constituencies: [
        Constituency(name: 'Bawku Central', mp: 'Mahama Ayariga', party: 'NDC'),
        Constituency(name: 'Binduri', mp: 'Mahmoud Issifu', party: 'NDC'),
        Constituency(
          name: 'Bolgatanga Central',
          mp: 'Isaac Adongo',
          party: 'NDC',
        ),
        Constituency(
          name: 'Bolgatanga East',
          mp: 'Dominic Akuritinga Ayine',
          party: 'NDC',
        ),
        Constituency(name: 'Bongo', mp: 'Charles Bawaduah', party: 'NDC'),
        Constituency(name: 'Builsa North', mp: 'James Agalga', party: 'NDC'),
        Constituency(name: 'Builsa South', mp: 'Clement Apaak', party: 'NDC'),
        Constituency(
          name: 'Chiana-Paga',
          mp: 'Nikyema Billa Alamzy',
          party: 'NDC',
        ),
        Constituency(name: 'Garu', mp: 'Anabah Thomas Winsum', party: 'NDC'),
        Constituency(name: 'Nabdam', mp: 'Mark Kurt Nawaane', party: 'NDC'),
        Constituency(
          name: 'Navrongo Central',
          mp: 'Simon Akibange Aworigo',
          party: 'NDC',
        ),
        Constituency(name: 'Pusiga', mp: 'Laadi Ayii Ayamba', party: 'NDC'),
        Constituency(name: 'Talensi', mp: 'Daniel Dung Mahama', party: 'NDC'),
        Constituency(
          name: 'Tempane',
          mp: 'Akanvariva Lydia Lamisi',
          party: 'NDC',
        ),
        Constituency(
          name: 'Zebilla',
          mp: 'Ebenezer Alumire Ndebilla',
          party: 'NDC',
        ),
      ],
    ),

    // Upper West Region - 11 seats
    Region(
      name: 'Upper West Region',
      constituencies: [
        Constituency(
          name: 'Daffiama-Bussie-Issa',
          mp: 'Sebastian Ngmenenso Sandaare',
          party: 'NDC',
        ),
        Constituency(name: 'Jirapa', mp: 'Cletus Seidu Dapilaah', party: 'NDC'),
        Constituency(name: 'Lambussie', mp: 'Titus Kofi Beyuo', party: 'NDC'),
        Constituency(name: 'Lawra', mp: 'Bede A. Zeideng', party: 'NDC'),
        Constituency(
          name: 'Nadowli Kaleo',
          mp: 'Sumah Anthony Mwinikaara',
          party: 'NDC',
        ),
        Constituency(name: 'Nandom', mp: 'Richard Kuuire', party: 'NDC'),
        Constituency(
          name: 'Sissala East',
          mp: 'Mohammed Issah Bataglia',
          party: 'NDC',
        ),
        Constituency(
          name: 'Sissala West',
          mp: 'Mohammed Adams Sukparu',
          party: 'NDC',
        ),
        Constituency(
          name: 'Wa Central',
          mp: 'Abdul-Rashid Hassan Pelpuo',
          party: 'NDC',
        ),
        Constituency(name: 'Wa East', mp: 'Godfred Seidu Jasaw', party: 'NDC'),
        Constituency(name: 'Wa West', mp: 'Peter Lanchene Toobu', party: 'NDC'),
      ],
    ),

    // Volta Region - 18 seats
    Region(
      name: 'Volta Region',
      constituencies: [
        Constituency(name: 'Adaklu', mp: 'Kwame Governs Agbodza', party: 'NDC'),
        Constituency(name: 'Afadjato South', mp: 'Frank Afriyie', party: 'NDC'),
        Constituency(
          name: 'Agotime-Ziope',
          mp: 'Charles Kwesi Agbeve',
          party: 'NDC',
        ),
        Constituency(
          name: 'Akatsi North',
          mp: 'Peter Kwasi Nortsu-Kotoe',
          party: 'NDC',
        ),
        Constituency(name: 'Akatsi South', mp: 'Bernard Ahiafor', party: 'NDC'),
        Constituency(name: 'Anlo', mp: 'Richard Kwame Sefe', party: 'NDC'),
        Constituency(
          name: 'Central Tongu',
          mp: 'Alexander Roosevelt Hottordze',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ho Central',
          mp: 'Richmond Edem Kofi Kpotosu',
          party: 'NDC',
        ),
        Constituency(
          name: 'Ho West',
          mp: 'Emmanuel Kwasi Bedzrah',
          party: 'NDC',
        ),
        Constituency(name: 'Hohoe', mp: 'Thomas Worlanyo Tsekpo', party: 'NDC'),
        Constituency(name: 'Keta', mp: 'Kwame Dzudzorli Gakpey', party: 'NDC'),
        Constituency(name: 'Ketu North', mp: 'Eric Edem Agbana', party: 'NDC'),
        Constituency(
          name: 'Ketu South',
          mp: 'Dzifa Abla Gomashie',
          party: 'NDC',
        ),
        Constituency(name: 'Kpando', mp: 'Sebastian Fred Deh', party: 'NDC'),
        Constituency(name: 'North Dayi', mp: 'Joycelyn Tetteh', party: 'NDC'),
        Constituency(
          name: 'North Tongu',
          mp: 'Samuel Okudzeto Ablakwa',
          party: 'NDC',
        ),
        Constituency(
          name: 'South Dayi',
          mp: 'Rockson-Nelson Dafeamekpor',
          party: 'NDC',
        ),
        Constituency(
          name: 'South Tongu',
          mp: 'Maxwell Kwame Lukutor',
          party: 'NDC',
        ),
      ],
    ),

    // Western Region - 17 seats
    Region(
      name: 'Western Region',
      constituencies: [
        Constituency(
          name: 'Ahanta West',
          mp: 'Mavis Kuukua Bissue',
          party: 'NDC',
        ),
        Constituency(
          name: 'Amenfi Central',
          mp: 'Joana Gyan Cudjoe',
          party: 'NDC',
        ),
        Constituency(
          name: 'Amenfi East',
          mp: 'Nicholas Amankwah',
          party: 'NDC',
        ),
        Constituency(name: 'Amenfi West', mp: 'Eric Afful', party: 'NDC'),
        Constituency(
          name: 'Effia',
          mp: 'Isaac Yaw Boamah-Nyarko',
          party: 'NPP',
        ),
        Constituency(
          name: 'Ellembelle',
          mp: 'Emmanuel Armah-Kofi Buah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Essikado-Ketan',
          mp: 'Grace Ayensu-Danquah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Evalue-Ajomoro-Gwira',
          mp: 'Kofi Arko Nokoe',
          party: 'NDC',
        ),
        Constituency(name: 'Jomoro', mp: 'Dorcas Affo-Toffey', party: 'NDC'),
        Constituency(
          name: 'Kwesimintsim',
          mp: 'Philip Fiifi Buckman',
          party: 'NDC',
        ),
        Constituency(name: 'Mpohor', mp: 'Bentil Godfred Henry', party: 'NDC'),
        Constituency(
          name: 'Prestea-Huni Valley',
          mp: 'Robert Wisdom Cudjoe',
          party: 'NDC',
        ),
        Constituency(name: 'Sekondi', mp: 'Blay Nyameke Armah', party: 'NDC'),
        Constituency(name: 'Shama', mp: 'Emelia Arthur', party: 'NDC'),
        Constituency(
          name: 'Takoradi',
          mp: 'Kwabena Okyere Darko-Mensah',
          party: 'NPP',
        ),
        Constituency(
          name: 'Tarkwa-Nsuaem',
          mp: 'Issa Salifu Taylor',
          party: 'NDC',
        ),
        Constituency(
          name: 'Wassa East',
          mp: 'Isaac Adjei Mensah',
          party: 'NDC',
        ),
      ],
    ),

    // Western North Region - 9 seats
    Region(
      name: 'Western North Region',
      constituencies: [
        Constituency(name: 'Aowin', mp: 'Oscar Ofori Larbi', party: 'NDC'),
        Constituency(name: 'Bia East', mp: 'Richard Acheampong', party: 'NDC'),
        Constituency(
          name: 'Bia West',
          mp: 'Mustapha Amadu Tanko',
          party: 'NDC',
        ),
        Constituency(
          name: 'Bibiani-Anhwiaso-Bekwai',
          mp: 'Bright Asamoah Brefo',
          party: 'NDC',
        ),
        Constituency(name: 'Bodi', mp: 'Sampson Ahi', party: 'NDC'),
        Constituency(
          name: 'Juabeso',
          mp: 'Kwabena Mintah Akandoh',
          party: 'NDC',
        ),
        Constituency(
          name: 'Sefwi-Akontombra',
          mp: 'Pious Kwame Nkuah',
          party: 'NDC',
        ),
        Constituency(
          name: 'Sefwi-Wiawso',
          mp: 'Kofi Benteh Afful',
          party: 'NDC',
        ),
        Constituency(name: 'Suaman', mp: 'Frederick Addy', party: 'NPP'),
      ],
    ),
  ];

  /// Get list of all region names
  static List<String> get regionNames => regions.map((r) => r.name).toList();

  /// Get constituencies for a specific region
  static List<Constituency> getConstituenciesForRegion(String regionName) {
    final region = regions.firstWhere(
      (r) => r.name == regionName,
      orElse: () => const Region(name: '', constituencies: []),
    );
    return region.constituencies;
  }

  /// Get constituency names for a specific region
  static List<String> getConstituencyNamesForRegion(String regionName) {
    return getConstituenciesForRegion(regionName).map((c) => c.name).toList();
  }

  /// Get MP for a specific constituency
  static String? getMPForConstituency(String constituencyName) {
    for (final region in regions) {
      for (final constituency in region.constituencies) {
        if (constituency.name == constituencyName) {
          return constituency.mp;
        }
      }
    }
    return null;
  }

  /// Get party for a specific constituency
  static String? getPartyForConstituency(String constituencyName) {
    for (final region in regions) {
      for (final constituency in region.constituencies) {
        if (constituency.name == constituencyName) {
          return constituency.party;
        }
      }
    }
    return null;
  }

  /// Find region by constituency name
  static String? getRegionForConstituency(String constituencyName) {
    for (final region in regions) {
      for (final constituency in region.constituencies) {
        if (constituency.name == constituencyName) {
          return region.name;
        }
      }
    }
    return null;
  }

  /// Get full constituency details
  static Constituency? getConstituencyDetails(String constituencyName) {
    for (final region in regions) {
      for (final constituency in region.constituencies) {
        if (constituency.name == constituencyName) {
          return constituency;
        }
      }
    }
    return null;
  }

  /// Get total number of constituencies
  static int get totalConstituencies =>
      regions.fold(0, (sum, region) => sum + region.constituencies.length);

  /// Get all constituencies across all regions
  static List<Constituency> get allConstituencies =>
      regions.expand((r) => r.constituencies).toList();

  /// Search constituencies by name (partial match)
  static List<Constituency> searchConstituencies(String query) {
    final lowerQuery = query.toLowerCase();
    return allConstituencies
        .where((c) => c.name.toLowerCase().contains(lowerQuery))
        .toList();
  }

  /// Search MPs by name (partial match)
  static List<Constituency> searchMPs(String query) {
    final lowerQuery = query.toLowerCase();
    return allConstituencies
        .where((c) => c.mp.toLowerCase().contains(lowerQuery))
        .toList();
  }

  /// Get constituencies by party
  static List<Constituency> getConstituenciesByParty(String party) {
    return allConstituencies.where((c) => c.party == party).toList();
  }

  /// Get party seat counts
  static Map<String, int> get partySeatCounts {
    final counts = <String, int>{};
    for (final constituency in allConstituencies) {
      counts[constituency.party] = (counts[constituency.party] ?? 0) + 1;
    }
    return counts;
  }

  /// Get all MPs for a specific region
  static List<Map<String, String>> getMPsForRegion(String regionName) {
    final constituencies = getConstituenciesForRegion(regionName);
    return constituencies
        .map((c) => {'name': c.mp, 'constituency': c.name, 'party': c.party})
        .toList();
  }

  /// Get constituency details with MP info
  static Map<String, String>? getConstituencyWithMP(String constituencyName) {
    final constituency = getConstituencyDetails(constituencyName);
    if (constituency == null) return null;
    return {
      'constituency': constituency.name,
      'mp': constituency.mp,
      'party': constituency.party,
    };
  }
}
