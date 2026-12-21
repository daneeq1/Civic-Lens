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
        Constituency(name: 'Asunafo North', mp: '', party: 'NDC'),
        Constituency(name: 'Asunafo South', mp: '', party: 'NDC'),
        Constituency(
          name: 'Asutifi North',
          mp: 'Addo, Ebenezer Kwaku',
          party: 'NDC',
        ),
        Constituency(name: 'Asutifi South', mp: '', party: 'NDC'),
        Constituency(
          name: 'Tano North',
          mp: 'Boako, Gideon  Ph.D, Ch.FE',
          party: 'NPP',
        ),
        Constituency(name: 'Tano South', mp: 'Asiedu, Charles', party: 'NDC'),
      ],
    ),

    // Ashanti Region - 47 seats
    Region(
      name: 'Ashanti Region',
      constituencies: [
        Constituency(name: 'Adansi-Akrofuom', mp: '', party: 'NDC'),
        Constituency(name: 'Adansi-Asokwa', mp: '', party: 'NDC'),
        Constituency(
          name: 'Afigya Kwabre North',
          mp: 'Adomako-Mensah, Collins',
          party: 'NPP',
        ),
        Constituency(
          name: 'Afigya Kwabre South',
          mp: 'Appianimaa Salam, Damata Ama',
          party: 'NPP',
        ),
        Constituency(name: 'Afigya Sekyere East', mp: '', party: 'NPP'),
        Constituency(
          name: 'Ahafo Ano North',
          mp: 'Agyemang-Prempeh, Eric Nana',
          party: 'NPP',
        ),
        Constituency(name: 'Ahafo Ano South East', mp: '', party: 'NDC'),
        Constituency(name: 'Ahafo Ano South West', mp: '', party: 'NPP'),
        Constituency(
          name: 'Asante-Akim Central',
          mp: 'Anyimadu-Antwi, Kwame',
          party: 'NPP',
        ),
        Constituency(name: 'Asante-Akim North', mp: '', party: 'IND'),
        Constituency(
          name: 'Asante-Akim South',
          mp: 'Asante-Boateng, Kwaku',
          party: 'NPP',
        ),
        Constituency(name: 'Asawase', mp: '', party: 'NDC'),
        Constituency(name: 'Asokwa', mp: 'Appiagyei, Patricia', party: 'NPP'),
        Constituency(
          name: 'Atwima-Kwanwoma',
          mp: 'Amankwa-Manu, Kofi',
          party: 'NPP',
        ),
        Constituency(name: 'Atwima-Mponua', mp: '', party: 'NPP'),
        Constituency(name: 'Atwima-Nwabiagya North', mp: '', party: 'NPP'),
        Constituency(name: 'Atwima-Nwabiagya South', mp: '', party: 'NPP'),
        Constituency(
          name: 'Bantama',
          mp: 'Asenso-Boakye, Francis',
          party: 'NPP',
        ),
        Constituency(name: 'Bekwai', mp: '', party: 'NPP'),
        Constituency(
          name: 'Bosome-Freho',
          mp: 'Asafo-Adjei Ayeh, Nana',
          party: 'NPP',
        ),
        Constituency(name: 'Bosomtwe', mp: 'Adutwum, Osei Yaw', party: 'NPP'),
        Constituency(
          name: 'Effiduase-Asokore',
          mp: 'Afriye, Nana Ayew',
          party: 'NPP',
        ),
        Constituency(name: 'Ejisu', mp: '', party: 'NPP'),
        Constituency(name: 'Ejura-Sekyedumase', mp: '', party: 'NDC'),
        Constituency(name: 'Fomena (Adansi North)', mp: '', party: 'NPP'),
        Constituency(
          name: 'Juaben',
          mp: 'Berepong Owusu-Akyaw, Francis Kwabena',
          party: 'NPP',
        ),
        Constituency(name: 'Kumawu', mp: 'Anim, Ernest Yaw', party: 'NPP'),
        Constituency(name: 'Kwabre East', mp: '', party: 'NPP'),
        Constituency(name: 'Kwadaso', mp: '', party: 'NPP'),
        Constituency(
          name: 'Mampong',
          mp: 'Ampratwum-Sarpong, Kwaku',
          party: 'NPP',
        ),
        Constituency(name: 'Manhyia North', mp: '', party: 'NPP'),
        Constituency(
          name: 'Manhyia South',
          mp: 'Baffour Awuah, Nana Agyei',
          party: 'NPP',
        ),
        Constituency(name: 'Manso Edubia', mp: '', party: 'NPP'),
        Constituency(name: 'Manso Nkwanta', mp: '', party: 'NPP'),
        Constituency(name: 'New Edubease', mp: '', party: 'NDC'),
        Constituency(name: 'Nhyiaeso', mp: 'Amoah, Stephen', party: 'NPP'),
        Constituency(name: 'Nsuta-Kwamang-Beposo', mp: '', party: 'NPP'),
        Constituency(
          name: 'Obuasi East',
          mp: 'Boakye-Yiadom, Patrick',
          party: 'NPP',
        ),
        Constituency(name: 'Obuasi West', mp: '', party: 'NPP'),
        Constituency(name: 'Odotobri', mp: '', party: 'NPP'),
        Constituency(
          name: 'Offinso North',
          mp: 'Asamoah, Fred Kyei',
          party: 'NPP',
        ),
        Constituency(
          name: 'Offinso South',
          mp: 'Asare Bediako, Vincent',
          party: 'NPP',
        ),
        Constituency(
          name: 'Oforikrom',
          mp: 'Aidoo, Michael Kwasi',
          party: 'NPP',
        ),
        Constituency(
          name: 'Old Tafo',
          mp: 'Assafuah, Ekow Vincent',
          party: 'NPP',
        ),
        Constituency(name: 'Sekyere Afram Plains', mp: '', party: 'NDC'),
        Constituency(name: 'Suame', mp: '', party: 'NPP'),
        Constituency(name: 'Subin', mp: '', party: 'NPP'),
      ],
    ),

    // Bono Region - 12 seats
    Region(
      name: 'Bono Region',
      constituencies: [
        Constituency(name: 'Banda Ahenkro', mp: 'Ahmed, Ibrahim', party: 'NDC'),
        Constituency(
          name: 'Berekum East',
          mp: 'Ampaabeng Kyeremeh, Simon',
          party: 'NDC',
        ),
        Constituency(name: 'Berekum West', mp: '', party: 'NDC'),
        Constituency(
          name: 'Dormaa Central',
          mp: 'Adu Jack, John Kwame',
          party: 'NDC',
        ),
        Constituency(
          name: 'Dormaa East',
          mp: 'Amma, Owusuah Rachel',
          party: 'NDC',
        ),
        Constituency(
          name: 'Dormaa West',
          mp: 'Asamoah, Vincent Oppong',
          party: 'NDC',
        ),
        Constituency(
          name: 'Jaman North',
          mp: 'Ahenkwah, Yaw Frederick',
          party: 'NDC',
        ),
        Constituency(name: 'Jaman South', mp: '', party: 'NPP'),
        Constituency(name: 'Sunyani East', mp: '', party: 'NDC'),
        Constituency(
          name: 'Sunyani West',
          mp: 'Amankwah, Millicent Yeboah',
          party: 'NDC',
        ),
        Constituency(name: 'Tain', mp: 'Adama, Sulemana', party: 'NDC'),
        Constituency(name: 'Wenchi', mp: '', party: 'NDC'),
      ],
    ),

    // Bono East Region - 11 seats
    Region(
      name: 'Bono East Region',
      constituencies: [
        Constituency(name: 'Atebubu-Amantin', mp: '', party: 'NDC'),
        Constituency(name: 'Kintampo North', mp: '', party: 'NDC'),
        Constituency(
          name: 'Kintampo South',
          mp: 'Adjei, Felicia',
          party: 'NDC',
        ),
        Constituency(name: 'Nkoranza North', mp: '', party: 'NDC'),
        Constituency(
          name: 'Nkoranza South',
          mp: 'Agyekum, Kwadwo Emmanuel',
          party: 'NDC',
        ),
        Constituency(
          name: 'Pru East',
          mp: 'Boam, Emmanuel Kwaku',
          party: 'NDC',
        ),
        Constituency(name: 'Pru West', mp: '', party: 'NDC'),
        Constituency(name: 'Sene East', mp: '', party: 'NDC'),
        Constituency(
          name: 'Sene West',
          mp: 'Ampofo, Twumasi Kwame',
          party: 'NDC',
        ),
        Constituency(name: 'Techiman North', mp: '', party: 'NDC'),
        Constituency(
          name: 'Techiman South',
          mp: 'Adjei-Mensah, Korsah Martin',
          party: 'NPP',
        ),
      ],
    ),

    // Central Region - 23 seats
    Region(
      name: 'Central Region',
      constituencies: [
        Constituency(name: 'Abura-Asebu-Kwamankese', mp: '', party: 'NDC'),
        Constituency(name: 'Agona East', mp: '', party: 'NDC'),
        Constituency(name: 'Agona West', mp: '', party: 'NDC'),
        Constituency(name: 'Ajumako-Enyan-Essiam', mp: '', party: 'NDC'),
        Constituency(
          name: 'Asikuma-Odoben-Brakwa',
          mp: 'Alhassan, Kobina Ghansah',
          party: 'NDC',
        ),
        Constituency(name: 'Assin Central', mp: '', party: 'NDC'),
        Constituency(name: 'Assin North', mp: '', party: 'NDC'),
        Constituency(name: 'Assin South', mp: '', party: 'NPP'),
        Constituency(name: 'Awutu-Senya East', mp: '', party: 'NDC'),
        Constituency(name: 'Awutu-Senya West', mp: '', party: 'NDC'),
        Constituency(name: 'Cape Coast North', mp: '', party: 'NDC'),
        Constituency(name: 'Cape Coast South', mp: '', party: 'NDC'),
        Constituency(
          name: 'Effutu',
          mp: 'Afenyo-Markin, Alexander',
          party: 'NPP',
        ),
        Constituency(name: 'Ekumfi', mp: '', party: 'NDC'),
        Constituency(name: 'Gomoa Central', mp: '', party: 'IND'),
        Constituency(name: 'Gomoa East', mp: '', party: 'NDC'),
        Constituency(name: 'Gomoa West', mp: '', party: 'NDC'),
        Constituency(
          name: 'Hemang Lower Denkyira',
          mp: 'Agyinsam, Lawrence',
          party: 'NPP',
        ),
        Constituency(name: 'Komenda-Edina-Eguafo-Abirem', mp: '', party: 'NDC'),
        Constituency(
          name: 'Mfantseman',
          mp: 'Arhin, Ebenezer Prince',
          party: 'NDC',
        ),
        Constituency(name: 'Twifo-Atii Morkwaa', mp: '', party: 'NDC'),
        Constituency(
          name: 'Upper Denkyira East',
          mp: 'Ankomah, Emelia',
          party: 'NDC',
        ),
        Constituency(
          name: 'Upper Denkyira West',
          mp: 'Amoako-Gyampah, Rudolf',
          party: 'NPP',
        ),
      ],
    ),

    // Eastern Region - 33 seats
    Region(
      name: 'Eastern Region',
      constituencies: [
        Constituency(name: 'Abetifi', mp: 'Acheampong, Bryan', party: 'NPP'),
        Constituency(
          name: 'Abirem',
          mp: 'Asuako Owiredu, Charles',
          party: 'NPP',
        ),
        Constituency(
          name: 'Abuakwa North',
          mp: 'Addo-Frempong, Nana Ampaw Kwame',
          party: 'NPP',
        ),
        Constituency(
          name: 'Abuakwa South',
          mp: 'Agyemang, Kingsley',
          party: 'NPP',
        ),
        Constituency(name: 'Achiase', mp: '', party: 'NPP'),
        Constituency(name: 'Afram Plains North', mp: '', party: 'IND'),
        Constituency(
          name: 'Afram Plains South',
          mp: 'Appiah, Boateng, Joseph',
          party: 'NDC',
        ),
        Constituency(
          name: 'Akim Oda',
          mp: 'Acquah, Akwasi Alexander',
          party: 'NPP',
        ),
        Constituency(name: 'Akim Swedru', mp: '', party: 'NPP'),
        Constituency(name: 'Akropong', mp: 'Awuku, Sammi', party: 'NPP'),
        Constituency(name: 'Akwapim South', mp: '', party: 'NDC'),
        Constituency(
          name: 'Akwatia',
          mp: 'Baidoo, Bernard Bediako',
          party: 'NDC',
        ),
        Constituency(name: 'Asene-Akroso-Manso', mp: '', party: 'NPP'),
        Constituency(
          name: 'Asuogyaman',
          mp: 'Ampem, Nyarko Thomas',
          party: 'NDC',
        ),
        Constituency(name: 'Atiwa East', mp: '', party: 'NPP'),
        Constituency(
          name: 'Atiwa West',
          mp: 'Asante, Laurette Korkor',
          party: 'NPP',
        ),
        Constituency(name: 'Ayensuano', mp: 'Asiedu, Ida Adjoa', party: 'NPP'),
        Constituency(name: 'Fanteakwa North', mp: '', party: 'NPP'),
        Constituency(name: 'Fanteakwa South', mp: '', party: 'NPP'),
        Constituency(name: 'Kade', mp: 'Agyare, Alexander', party: 'NPP'),
        Constituency(name: 'Lower Manya Krobo', mp: '', party: 'NDC'),
        Constituency(name: 'Lower West Akim', mp: '', party: 'NDC'),
        Constituency(name: 'Mpraeso', mp: '', party: 'NPP'),
        Constituency(name: 'New Juaben North', mp: '', party: 'NPP'),
        Constituency(name: 'New Juaben South', mp: '', party: 'NPP'),
        Constituency(name: 'Nkawkaw', mp: '', party: 'NPP'),
        Constituency(
          name: 'Nsawam Adoagyiri',
          mp: 'Annoh-Dompreh, Frank',
          party: 'NPP',
        ),
        Constituency(name: 'Ofoase-Ayirebi', mp: '', party: 'NPP'),
        Constituency(
          name: 'Okere',
          mp: 'Addo-Kenneth, Daniel Nana',
          party: 'NPP',
        ),
        Constituency(name: 'Suhum', mp: 'Aseidu Bekoe, Frank', party: 'NPP'),
        Constituency(name: 'Upper Manya Krobo', mp: '', party: 'NDC'),
        Constituency(name: 'Upper West Akim', mp: '', party: 'NDC'),
        Constituency(name: 'Yilo Krobo', mp: '', party: 'NDC'),
      ],
    ),

    // Greater Accra Region - 34 seats
    Region(
      name: 'Greater Accra Region',
      constituencies: [
        Constituency(name: 'Ablekuma Central', mp: '', party: 'NDC'),
        Constituency(
          name: 'Ablekuma North',
          mp: 'Aubynn, Ewurabena',
          party: 'NDC',
        ),
        Constituency(name: 'Ablekuma South', mp: '', party: 'NDC'),
        Constituency(name: 'Ablekuma West', mp: 'Addo, Kweku', party: 'NDC'),
        Constituency(name: 'Ada', mp: '', party: 'NDC'),
        Constituency(name: 'Adenta', mp: '', party: 'NDC'),
        Constituency(name: 'Amasaman', mp: 'Afenyo, Sedem Kweku', party: 'NDC'),
        Constituency(name: 'Anyaa-Sowutuom', mp: '', party: 'NPP'),
        Constituency(name: 'Ashaiman', mp: '', party: 'NDC'),
        Constituency(name: 'Ayawaso Central', mp: '', party: 'NDC'),
        Constituency(
          name: 'Ayawaso East',
          mp: 'Ahmed, Mohammed Baba Jamal',
          party: 'NDC',
        ),
        Constituency(name: 'Ayawaso North', mp: '', party: 'NDC'),
        Constituency(name: 'Ayawaso West Wuogon', mp: '', party: 'NDC'),
        Constituency(
          name: 'Bortianor-Ngleshie-Amanfro',
          mp: 'Akwetey, Okle Felix',
          party: 'NDC',
        ),
        Constituency(name: 'Dade Kotopon', mp: '', party: 'NDC'),
        Constituency(
          name: 'Dome Kwabenya',
          mp: 'Akurugu, Faustina Elikplim',
          party: 'NDC',
        ),
        Constituency(
          name: 'Domeabra-Obom',
          mp: 'Awuku Yibor, Isaac',
          party: 'NDC',
        ),
        Constituency(name: 'Korle Klottey', mp: '', party: 'NDC'),
        Constituency(
          name: 'Kpone-Katamanso',
          mp: 'Akuerteh, Tettey Joseph',
          party: 'NDC',
        ),
        Constituency(name: 'Krowor', mp: '', party: 'NDC'),
        Constituency(name: 'Ledzokuku', mp: '', party: 'NDC'),
        Constituency(name: 'Madina', mp: '', party: 'NDC'),
        Constituency(name: 'Ningo-Prampram', mp: '', party: 'NDC'),
        Constituency(name: 'Odododiodio', mp: '', party: 'NDC'),
        Constituency(
          name: 'Okaikwei Central',
          mp: 'Boamah, Yaw Patrick',
          party: 'NPP',
        ),
        Constituency(
          name: 'Okaikwei North',
          mp: 'Awuni,  Lardi  Theresa',
          party: 'NDC',
        ),
        Constituency(
          name: 'Okaikwei South',
          mp: 'Adomako, Ernest',
          party: 'NDC',
        ),
        Constituency(name: 'Sege', mp: 'Bessey, Daniel Keshi', party: 'NDC'),
        Constituency(name: 'Shai-Osudoku', mp: '', party: 'NDC'),
        Constituency(name: 'Tema Central', mp: '', party: 'NPP'),
        Constituency(
          name: 'Tema East',
          mp: 'Ashai, Odamtten Isaac',
          party: 'NDC',
        ),
        Constituency(name: 'Tema West', mp: '', party: 'NDC'),
        Constituency(name: 'Trobu', mp: '', party: 'NPP'),
        Constituency(name: 'Weija Gbawe', mp: '', party: 'NPP'),
      ],
    ),

    // Northern Region - 18 seats
    Region(
      name: 'Northern Region',
      constituencies: [
        Constituency(name: 'Bimbilla', mp: '', party: 'NPP'),
        Constituency(name: 'Gushegu', mp: '', party: 'NPP'),
        Constituency(name: 'Karaga', mp: 'Adam, Amin Mohammed', party: 'NPP'),
        Constituency(name: 'Kpandai', mp: '', party: 'NPP'),
        Constituency(name: 'Kumbungu', mp: 'Adam, Hamza', party: 'NDC'),
        Constituency(name: 'Mion', mp: '', party: 'NDC'),
        Constituency(
          name: 'Nanton',
          mp: 'Abdul-Khaliq, Mohammed Sherif',
          party: 'NDC',
        ),
        Constituency(name: 'Saboba', mp: '', party: 'NDC'),
        Constituency(name: 'Sagnarigu', mp: '', party: 'NDC'),
        Constituency(name: 'Savelugu', mp: '', party: 'NPP'),
        Constituency(
          name: 'Tamale Central',
          mp: 'Alidu, Seidu Mahama',
          party: 'NDC',
        ),
        Constituency(name: 'Tamale North', mp: '', party: 'NDC'),
        Constituency(name: 'Tamale South', mp: '', party: 'NDC'),
        Constituency(name: 'Tatale-Sanguli', mp: '', party: 'NDC'),
        Constituency(name: 'Tolon', mp: '', party: 'NPP'),
        Constituency(name: 'Wulensi', mp: '', party: 'IND'),
        Constituency(name: 'Yendi', mp: 'Abdul-Fatawu, Alhassan', party: 'NDC'),
        Constituency(name: 'Zabzugu', mp: '', party: 'NDC'),
      ],
    ),

    // North East Region - 6 seats
    Region(
      name: 'North East Region',
      constituencies: [
        Constituency(name: 'Bunkpurugu', mp: 'Bandim, Abed-Nego', party: 'NDC'),
        Constituency(
          name: 'Chereponi',
          mp: 'Alajor, Seidu Alhassan',
          party: 'NDC',
        ),
        Constituency(name: 'Nalerigu Gambaga', mp: '', party: 'NPP'),
        Constituency(name: 'Walewale', mp: '', party: 'NPP'),
        Constituency(
          name: 'Yagaba-Kubori (Walewale West)',
          mp: '',
          party: 'NPP',
        ),
        Constituency(name: 'Yunyoo', mp: '', party: 'NDC'),
      ],
    ),

    // Oti Region - 9 seats
    Region(
      name: 'Oti Region',
      constituencies: [
        Constituency(name: 'Akan', mp: '', party: 'NDC'),
        Constituency(name: 'Biakoye', mp: '', party: 'NDC'),
        Constituency(name: 'Buem', mp: '', party: 'NDC'),
        Constituency(name: 'Guan', mp: '', party: 'NDC'),
        Constituency(name: 'Krachi East', mp: '', party: 'NDC'),
        Constituency(name: 'Krachi Nchumuru', mp: '', party: 'NDC'),
        Constituency(name: 'Krachi West', mp: '', party: 'NDC'),
        Constituency(name: 'Nkwanta North', mp: '', party: 'NDC'),
        Constituency(name: 'Nkwanta South', mp: '', party: 'NDC'),
      ],
    ),

    // Savannah Region - 7 seats
    Region(
      name: 'Savannah Region',
      constituencies: [
        Constituency(name: 'Bole Bamboi', mp: '', party: 'NDC'),
        Constituency(name: 'Daboya-Mankarigu', mp: '', party: 'NDC'),
        Constituency(name: 'Damango', mp: '', party: 'NPP'),
        Constituency(name: 'Salaga North', mp: '', party: 'NDC'),
        Constituency(name: 'Salaga South', mp: '', party: 'NDC'),
        Constituency(name: 'Sawla-Tuna-Kalba', mp: '', party: 'NDC'),
        Constituency(name: 'Yapei-Kusawgu', mp: '', party: 'NDC'),
      ],
    ),

    // Upper East Region - 15 seats
    Region(
      name: 'Upper East Region',
      constituencies: [
        Constituency(name: 'Bawku Central', mp: '', party: 'NDC'),
        Constituency(name: 'Binduri', mp: '', party: 'NDC'),
        Constituency(
          name: 'Bolgatanga Central',
          mp: 'Adongo, Isaac',
          party: 'NDC',
        ),
        Constituency(
          name: 'Bolgatanga East',
          mp: 'Ayine, Akuritinga Dominic',
          party: 'NDC',
        ),
        Constituency(name: 'Bongo', mp: 'Bawaduah, Charles', party: 'NDC'),
        Constituency(name: 'Builsa North', mp: 'Agalga, James', party: 'NDC'),
        Constituency(
          name: 'Builsa South',
          mp: 'Apaak, Abas  Clement',
          party: 'NDC',
        ),
        Constituency(
          name: 'Chiana-Paga',
          mp: 'Alamzy, Nikyema Billa',
          party: 'NDC',
        ),
        Constituency(name: 'Garu', mp: '', party: 'NDC'),
        Constituency(name: 'Nabdam', mp: '', party: 'NDC'),
        Constituency(
          name: 'Navrongo Central',
          mp: 'AKIBANGE AWORIGO, SIMON',
          party: 'NDC',
        ),
        Constituency(name: 'Pusiga', mp: 'Ayamba, Ayii  Laadi', party: 'NDC'),
        Constituency(name: 'Talensi', mp: '', party: 'NDC'),
        Constituency(
          name: 'Tempane',
          mp: 'Akanvariba, Lamisi Lydia',
          party: 'NDC',
        ),
        Constituency(
          name: 'Zebilla',
          mp: 'Alumire Ndebilla, Ebenezer',
          party: 'NDC',
        ),
      ],
    ),

    // Upper West Region - 11 seats
    Region(
      name: 'Upper West Region',
      constituencies: [
        Constituency(name: 'Daffiama-Bussie-Issa', mp: '', party: 'NDC'),
        Constituency(name: 'Jirapa', mp: '', party: 'NDC'),
        Constituency(name: 'Lambussie', mp: '', party: 'NDC'),
        Constituency(name: 'Lawra', mp: '', party: 'NDC'),
        Constituency(name: 'Nadowli Kaleo', mp: '', party: 'NDC'),
        Constituency(name: 'Nandom', mp: '', party: 'NDC'),
        Constituency(
          name: 'Sissala East',
          mp: 'Bataglia, Mohammed Issah',
          party: 'NDC',
        ),
        Constituency(name: 'Sissala West', mp: '', party: 'NDC'),
        Constituency(name: 'Wa Central', mp: '', party: 'NDC'),
        Constituency(name: 'Wa East', mp: '', party: 'NDC'),
        Constituency(name: 'Wa West', mp: '', party: 'NDC'),
      ],
    ),

    // Volta Region - 18 seats
    Region(
      name: 'Volta Region',
      constituencies: [
        Constituency(
          name: 'Adaklu',
          mp: 'Agbodza, Governs Kwame',
          party: 'NDC',
        ),
        Constituency(name: 'Afadjato South', mp: '', party: 'NDC'),
        Constituency(
          name: 'Agotime-Ziope',
          mp: 'Agbeve, Akwasi Charles',
          party: 'NDC',
        ),
        Constituency(name: 'Akatsi North', mp: '', party: 'NDC'),
        Constituency(
          name: 'Akatsi South',
          mp: 'Ahiafor, Bernard',
          party: 'NDC',
        ),
        Constituency(name: 'Anlo', mp: '', party: 'NDC'),
        Constituency(name: 'Central Tongu', mp: '', party: 'NDC'),
        Constituency(name: 'Ho Central', mp: '', party: 'NDC'),
        Constituency(
          name: 'Ho West',
          mp: 'Bedzrah, Kwasi Emmanuel',
          party: 'NDC',
        ),
        Constituency(name: 'Hohoe', mp: '', party: 'NDC'),
        Constituency(name: 'Keta', mp: '', party: 'NDC'),
        Constituency(name: 'Ketu North', mp: 'Agbana, Eric Edem', party: 'NDC'),
        Constituency(name: 'Ketu South', mp: '', party: 'NDC'),
        Constituency(name: 'Kpando', mp: '', party: 'NDC'),
        Constituency(name: 'North Dayi', mp: '', party: 'NDC'),
        Constituency(
          name: 'North Tongu',
          mp: 'Ablakwa, Okudzeto Samuel',
          party: 'NDC',
        ),
        Constituency(name: 'South Dayi', mp: '', party: 'NDC'),
        Constituency(name: 'South Tongu', mp: '', party: 'NDC'),
      ],
    ),

    // Western Region - 17 seats
    Region(
      name: 'Western Region',
      constituencies: [
        Constituency(
          name: 'Ahanta West',
          mp: 'Bissue, Mavis Kuukua',
          party: 'NDC',
        ),
        Constituency(name: 'Amenfi Central', mp: '', party: 'NDC'),
        Constituency(
          name: 'Amenfi East',
          mp: 'Amankwah, Nicholas',
          party: 'NDC',
        ),
        Constituency(name: 'Amenfi West', mp: 'Afful, Eric', party: 'NDC'),
        Constituency(name: 'Effia', mp: 'Boamah-Nyarko, Isaac', party: 'NPP'),
        Constituency(name: 'Ellembelle', mp: '', party: 'NDC'),
        Constituency(name: 'Essikado-Ketan', mp: '', party: 'NDC'),
        Constituency(name: 'Evalue-Ajomoro-Gwira', mp: '', party: 'NDC'),
        Constituency(name: 'Jomoro', mp: '', party: 'NDC'),
        Constituency(name: 'Kwesimintsim', mp: '', party: 'NDC'),
        Constituency(name: 'Mpohor', mp: 'Bentil, Godfred Henry', party: 'NDC'),
        Constituency(name: 'Prestea-Huni Valley', mp: '', party: 'NDC'),
        Constituency(name: 'Sekondi', mp: 'Armah, Blay Nyameke', party: 'NDC'),
        Constituency(name: 'Shama', mp: 'Arthur, Emelia', party: 'NDC'),
        Constituency(name: 'Takoradi', mp: '', party: 'NPP'),
        Constituency(name: 'Tarkwa-Nsuaem', mp: '', party: 'NDC'),
        Constituency(name: 'Wassa East', mp: '', party: 'NDC'),
      ],
    ),

    // Western North Region - 9 seats
    Region(
      name: 'Western North Region',
      constituencies: [
        Constituency(name: 'Aowin', mp: '', party: 'NDC'),
        Constituency(name: 'Bia East', mp: 'Acheampong, Richard', party: 'NDC'),
        Constituency(
          name: 'Bia West',
          mp: 'Amadu, Tanko Mustapha',
          party: 'NDC',
        ),
        Constituency(
          name: 'Bibiani-Anhwiaso-Bekwai',
          mp: 'Asamoah Brefo, Bright',
          party: 'NDC',
        ),
        Constituency(name: 'Bodi', mp: 'Ahi, Sampson', party: 'NDC'),
        Constituency(name: 'Juabeso', mp: '', party: 'NDC'),
        Constituency(name: 'Sefwi-Akontombra', mp: '', party: 'NDC'),
        Constituency(
          name: 'Sefwi-Wiawso',
          mp: 'Afful, Kofi Benteh',
          party: 'NDC',
        ),
        Constituency(name: 'Suaman', mp: 'Addy, Frederick', party: 'NPP'),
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
          final mp = constituency.mp.trim();
          return mp.isEmpty ? null : mp;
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
        .where(
          (c) =>
              c.mp.trim().isNotEmpty && c.mp.toLowerCase().contains(lowerQuery),
        )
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
        .where((c) => c.mp.trim().isNotEmpty)
        .map((c) => {'name': c.mp, 'constituency': c.name, 'party': c.party})
        .toList();
  }

  /// Get constituency details with MP info
  static Map<String, String>? getConstituencyWithMP(String constituencyName) {
    final constituency = getConstituencyDetails(constituencyName);
    if (constituency == null || constituency.mp.trim().isEmpty) return null;
    return {
      'constituency': constituency.name,
      'mp': constituency.mp,
      'party': constituency.party,
    };
  }
}
