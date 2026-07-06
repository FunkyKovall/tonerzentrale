//Config
//-----------------
// Suche automatisch starten???
var search_auto = true;   // Anderenfalls wird ein Button eingeblendet!
var std_sortDirection = 'ASC';
var tb_sort_active = false;
var tb_sort_dir = 'DESC';
var html_prices = "";
//-------------------

//Debugmodus
var debug = false;
var checkedItems = [];
var dkr_enabled = false;
var lang = 'de';

var texts = {
    'en': {
        'Alle': 'all',
        'Tinte': 'Ink',
        'Nur Drucken': 'printer only',
        'mindestens mit:': 'at least:',
        'LAN (Kabel)': 'LAN(cable)',
        'WLAN (Funk)': 'WLAN (Funk)',
        'Zusatzfach oder Option': 'add. paper tray / optional',
        'Duplexeinheit': 'duplex',
        'Fax': 'fax',
        'Multifunktion': 'multifunction',
        'ADF autom.Vorl.-Einzug': 'ADF',
        'Drucktempo': 'printing-speed',
        'bis zu Seiten pro Min.': 'pages per min',
        'Grund Garantie': 'warranty',
        'Jahr': 'year',
        'vor Ort': 'on-site',
        'Sortierrichtung': 'sorting order',
        'Jhr.': 'yr.',
        'Drucker-Profisuche + Druckkostenrechner': 'Den richtigen Drucker finden und Druckkosten berechnen',
        'Zum Vergleich hinzu': 'add to comparison',
        '...mehr Details und Zubeh&ouml;r': '...more details and supplies',
        'Preis': 'price',
        'Hersteller': 'manufacturer',
        'Preisbereiche': 'price categories',
        'Drucker gefunden': 'printers found',
        'Nach Herstellern sortiert': 'Sorted according to manufacturer',
        'Nach Preis sortiert': 'Sorted according to price',

        'Auswahl: Hersteller': 'Selection manufacturer',
        'Auswahl: Hersteller Info': 'Select your favorites here or if you are not sure, select <i>all</i>.<br /><b>Tip</b>: Selecting all often brings surprising results!',

        'Auswahl: Laser oder Tinte': 'Selection: Laser or Ink',
        'Auswahl: Laser oder Tinte Info': 'Here you can select both types at the same time.<br /><b>Text printing</b>: No difference.<br /><b>Images</b>: Laser printers deliver good images. Those who need glossy photos are better off with ink.<br /><b>Speed</b>: Laser is usually much faster.<br /><b>Noice level</b>: Laser is usually quiter.<br /><b>Printing costs</b>: Mostly the same.<br /><b>Advantage Laser</b>: Fewer problems with the printed image.<br /><b>Otherwise</b>: &quot;Question of faith&#9786;&quot;<br />',

        'Auswahl: DIN-A4 oder A3': 'Selection: DIN-A4 or A3',
        'Auswahl: DIN-A4 oder A3 Info': 'Basically: Purchase price of A3 is significantly higher<br />(does not mean the printing costs!)<br /><b>Tip</b>: Whoever needs A3 from time to time should <br />get an A4 and - if the space allows it - <br />a cheap A3 ink printer<br />(can already be found from around 250 Euros)',

        'Auswahl: Color oder Mono': 'Selection: Color or Mono',
        'Auswahl: Color oder Mono Info': 'Color printing is always more expensive than mono. If you rarely print in color, you can only set &quot;B/W printing&quot; or &quot;toner saving mode&quot; in the color options on most printers.',

        'Auswahl: Nur Drucken': 'Selection: printer only',
        'Auswahl: Nur Drucken Info': 'Important! The clear advantage over multifunction printers is the printing costs (at least for laser printers).<br />Multifunction printers usually only offer smaller and more expensive toner-ink units.',

        'Auswahl: LAN (Local Area Network)': 'Selection: LAN (Local Area Network)',
        'Auswahl: LAN (Local Area Network) Info': 'Printer is connected to the router via network cable.<br /><b>Advantage</b>: Printer can also be shared with other PCs or process print jobs via cell phone or Internet.<br /><b>Tip</b>: Those who only use their printer alone on their PC do not need a LAN connection. Those who want to share the printer with other PC users can also achieve this via the USB port with sharing with others. Disadvantage: Your PC must then always be switched on so that others can access the printer!',

        'Auswahl: WLAN (kabellose Funkverbindung)': 'Selection: Wi-Fi (wireless radio connection)',
        'Auswahl: WLAN (kabellose Funkverbindung) Info': "Same properties as LAN.<br />Advantage: You don&#39;t have to lay cables.<br />Disadvantage: More susceptible to hacker attacks.",

        'Auswahl: Zusatzfach oder Option': 'Selection: additional paper tray / optional',
        'Auswahl: Zusatzfach oder Option Info': 'In general, the printers are equipped with a standard tray and a manual feed. Do you need a second paper tray? Then choose this option. Only printers that either already have an additional tray or have the option to purchase an additional tray will be displayed.',

        'Auswahl: Duplexeinheit': 'Selection: Duplex Unit',
        'Auswahl: Duplexeinheit Info': 'Built-in the printer to enable automatic double-sided printing. Unlike printers that only have the option of <i>double-sided printing possible</i>, here the paper needs to be manually flipped.',

        'Auswahl: Multifunktion': 'Selection: Multifunction',
        'Auswahl: Multifunktion Info': 'Basic functions that every multifunction printer has:<br />Printing, scanning, and copying.<br />Otherwise, the same options as with printers only: LAN, WLAN, additional tray, and duplex unit.',

        'Auswahl: Fax': 'Selection: Fax',
        'Auswahl: Fax Info': 'Who still needs it',

        'Auswahl: ADF (automatischer Dokumenteneinzug)': 'Selection: ADF (Automatic Document Feeder)',
        'Auswahl: ADF (automatischer Dokumenteneinzug) Info': 'Here you can insert multiple sheets for copying or scanning. Without ADF, you would have to place the sheets individually on the scanner glass.',

        'Grund Garantie Info': 'Info:',
        'Grund Garantie Info Text': '<b>Returns:</b> Buyer must bring the printer to the manufacturer or retailer.<br><br><b>On-Site:</b> Printer is checked, repaired, replaced, etc. at the customer\\\'s location.<br>Please make sure to carefully observe the respective, sometimes different warranty conditions of the manufacturers for both types! For example, registration with the manufacturer may be required for &quot;On-Site&quot; warranty.',

        'Auswahl: Drucktempo': 'Selection: Printing Speed',
'Auswahl: Drucktempo Info': 'Here you can choose how many pages per minute the printer should output.<br /><b>Note:</b> The faster the printer, the more expensive the purchase (not the printing costs!)',
        'gr&ouml;&szlig;te Tonerkapazit&auml;t schwarz': 'largest black toner capacity',
    },
    'de': {
        'Alle': 'Alle',
        'Tinte': 'Tinte',
        'Nur Drucken': 'Nur Drucken',
        'mindestens mit:': 'mindestens mit:',
        'LAN (Kabel)': 'LAN (Kabel)',
        'WLAN (Funk)': 'WLAN (wireless)',
        'Zusatzfach oder Option': 'Zusatzfach oder Option',
        'Duplexeinheit': 'Duplexeinheit',
        'Fax': 'Fax',
        'Multifunktion': 'Multifunktion',
        'ADF autom.Vorl.-Einzug': 'ADF autom.Vorl.-Einzug',
        'Drucktempo': 'Drucktempo',
        'bis zu Seiten pro Min.': 'bis zu Seiten pro Min.',
        'Grund Garantie': 'Grund Garantie',
        'Jahr': 'Jahr',
        'vor Ort': 'vor Ort',
        'Sortierrichtung': 'Sortierrichtung',
        'Jhr.': 'Jhr.',
        'Drucker-Profisuche + Druckkostenrechner': 'Druckkosten berechnen leicht gemacht. Mit ein paar Klicks finden Sie aus ca. 1.000 Druckern genau Ihren Drucker plus Druckkostenrechner!',
        'Zum Vergleich hinzu': 'Zum Vergleich hinzu',
        '...mehr Details und Zubeh&ouml;r': '...mehr Details und Zubeh&ouml;r',
        'Preis': 'Preis',
        'Hersteller': 'Hersteller',
        'Preisbereiche': 'Preisbereiche',
        'Drucker gefunden': 'Drucker gefunden',
        'Nach Herstellern sortiert': 'Nach Herstellern sortiert',
        'Nach Preis sortiert': 'Nach Preis sortiert',

        'Auswahl: Hersteller': 'Auswahl: Hersteller',
        'Auswahl: Hersteller Info': 'W&auml;hle hier deine Favoriten oder wenn du nicht sicher bist, w&auml;hle <i>Alle</i>.<br /><b>Tipp</b>: Alle ausw&auml;hlen bringt oft &uuml;berraschende Ergebnisse!',

        'Auswahl: Laser oder Tinte': 'Auswahl: Laser oder Tinte',
        'Auswahl: Laser oder Tinte Info': 'Hier kannst du beide Arten gleichzeitig ausw&auml;hlen.<br /><b>Textdruck</b>: Kein Unterschied.<br /><b>Bilder</b>: Laserdrucker liefern gute Bilder. Wer Hochglanzfotos braucht ist mit Tinte besser dran.<br /><b>Geschwindigkeit</b>: Laser meist deutlich schneller.<br /><b>Ger&auml;uschpegel</b>: Laser meist leiser.<br /><b>Druckkosten</b>: Meist gleich.<br /><b>Vorteil Laser</b>: Weniger Probleme beim Druckbild.<br /><b>Ansonsten</b>: &quot;Glaubensfrage&#9786;&quot;<br />',

        'Auswahl: DIN-A4 oder A3': 'Auswahl: DIN-A4 oder A3',
        'Auswahl: DIN-A4 oder A3 Info': 'Grunds&auml;tzlich: Anschaffungspreis A3 immer deutlich h&ouml;her (meint nicht die Druckkosten!)<br /><b>Tipp</b>: Wer A3 ab und zu ben&ouml;tigt sollte sich einen A4 zulegen und sich - sofern Platz - einen g&uuml;nstigen A3 Tintendrucker (gibt es schon ab cirka 250 Euro) zulegen.',

        'Auswahl: Color oder Mono': 'Auswahl: Color oder Mono',
        'Auswahl: Color oder Mono Info': 'Buntdruck ist immer teuerer als Mono. Wer nur selten farbig druckt, kann bei den meisten Druckern in den Farboptionen nur &quot;SW-Druck&quot; oder &quot;Tonersparmodus&quot; einstellen.',

        'Auswahl: Nur Drucken': 'Auswahl: Nur Drucken',
        'Auswahl: Nur Drucken Info': 'Wichtg! Klarer Vorteil gegen&uuml;ber Multifunktionsdrucker sind die Druckkosten (zumindest bei Laserdruckern).<br />Multifunktionsdrucker bieten meist nur kleinere und teurere Toner-Tinteneinheiten.',

        'Auswahl: LAN (Local Area Network)': 'Auswahl: LAN (Local Area Network)',
        'Auswahl: LAN (Local Area Network) Info': 'Drucker ist per Netzwerkkabel mit dem Router verbunden.<br /><b>Vorteil</b>: Drucker kann auch f&uuml;r andere PCs freigegeben werden oder Druckauftr&auml;ge &uuml;ber das Handy oder Internet verarbeiten.<br /><b>Tipp</b>: Wer seinen Drucker nur alleine an seinem PC nutzt, braucht keinen LAN Anschluss. Wer den Drucker mit anderen PC Anwendern teilen m&ouml;chte kann das auch &uuml;ber den USB Anschlu mit <i>Freigabe f&uuml;r Andere</i> erreichen. Nachteil: Dein PC muss dann immer eingeschaltet sein damit andere auf den Drucker zugreifen k&ouml;nnen!',

        'Auswahl: WLAN (kabellose Funkverbindung)': 'Auswahl: WLAN (kabellose Funkverbindung)',
        'Auswahl: WLAN (kabellose Funkverbindung) Info': 'Gleiche Eigenschaften wie LAN.<br />Vorteil: Du musst kein Kabel verlegen.<br />Nachteil: Anf&auml;lliger f&uuml;r Hackerangriffe.',

        'Auswahl: Zusatzfach oder Option': 'Auswahl: Zusatzfach oder Option',
        'Auswahl: Zusatzfach oder Option Info': 'Grunds&auml;tzlich sind die Drucker mit einen Standardschacht und einer manuellen Zuf&uuml;hrung ausgestattet. Brauchst du einen zweiten Papierschacht? Dann diese Option w&auml;hlen. Dann werden nur Drucker angezeigt die entweder bereits einen Zusatzschacht besitzen oder die Option eine Zusatzschacht nachkaufen zu k&ouml;nnen.',

        'Auswahl: Duplexeinheit': 'Auswahl: Duplexeinheit',
        'Auswahl: Duplexeinheit Info': 'Im Drucker fest verbaut, damit automatischer doppelseitiger Druck m&ouml;glich. Im Gegensatz zu Druckern nur mit der Option <i>doppelseitiger Drucken m&ouml;glich</i>. Hier muss das Papier manuell gewendet werden.',

        'Auswahl: Multifunktion': 'Auswahl: Multifunktion',
        'Auswahl: Multifunktion Info': 'Grundfunktionen die jeder Multidrucker hat:<br />Drucken, Scannen und Kopieren.<br />Ansonsten gleiche Optionen wie bei nur Drucker: LAN, WLAN, Zusatzfach und Duplexeinheit.',

        'Auswahl: Fax': 'Auswahl: Fax',
        'Auswahl: Fax Info': 'Wer&#39;s noch braucht',

        'Auswahl: ADF (automatischer Dokumenteneinzug)': 'Auswahl: ADF (automatischer Dokumenteneinzug)',
        'Auswahl: ADF (automatischer Dokumenteneinzug) Info': 'Hier kannst du mehrere Bl&auml;tter zum Kopieren oder Scannen einlegen. Ohne ADF m&uuml;sstest du die Bl&auml;tter einzeln auf das Vorlagenglas legen.',

        'Grund Garantie Info': 'Info:',
        'Grund Garantie Info Text': '<b>Retour:</b> K&auml;ufer muss Drucker selber zu Hersteller oder H&auml;ndler bringen.<br><br><b>VorOrt:</b> Drucker wird beim Kunden gepr&uuml;ft, repariert, getauscht etc.<br>Bitte zu beiden Arten unbedingt die jeweiligen z.T. unterschiedlichen<br>Garantiebedingungen der Hersteller beachten! So kann z.B. bei &quot;VorOrt&quot; eine<br>Registrierung beim Hersteller notwendig sein.',

        'Auswahl: Drucktempo': 'Auswahl: Drucktempo',
        'Auswahl: Drucktempo Info': 'Hier kannst du ausw&auml;hlen wieviel Seiten pro Minute<br /> der Drucker ausgeben sollte.<br /><b>Anmerkung</b>: Je schneller ein Drucker desto teurer <br />die Anschaffung (nicht die Druckkosten!)',
        'gr&ouml;&szlig;te Tonerkapazit&auml;t schwarz': 'gr&ouml;&szlig;te Tonerkapazit&auml;t schwarz',

    }
};

// Alle verf&uuml;gbaren Hersteller
var printmenu = [
    { value: 'DKR', img: 'MENUE-DRUCKER.jpg', display: '<span style=\'background: #67B4B4\'><u>Drucker/Multifunktion</u></span>', active: true },
    { value: 'BON', img: 'MENUE-BON.jpg', display: 'BON Drucker', active: true },
    { value: 'CD', img: 'MENUE-CD-DRUCKER.jpg', display: 'CD Drucker', active: true },
    { value: 'FAX-LASER', img: 'MENUE-FAX-LASER.jpg', display: 'Faxger&auml;te Laser', active: true },
    { value: 'FAX-THERMO', img: 'MENUE-FAX-THERMO.jpg', display: 'Faxger&auml;te Thermo', active: true },
    { value: 'FAX-TINTE', img: 'MENUE-FAX-TINTE.jpg', display: 'Faxger&auml;te Tinte', active: true },
    { value: 'GEL', img: 'MENUE-GEL.jpg', display: 'Gel Drucker', active: true },
    { value: 'ETIKETTEN', img: 'MENUE-ETIKETT.jpg', display: 'Etiketten Drucker', active: true },
    { value: 'FLACHBETT', img: 'MENUE-FLACH.jpg', display: 'Flachbett-Drucker', active: true },
    { value: 'KASSE', img: 'MENUE-KASSE.jpg', display: 'Kassensysteme', active: true },
    { value: 'KOPIERER', img: 'MENUE-KOPIERER.jpg', display: 'Kopierer/Druckersysteme', active: true },
    { value: 'MATRIX', img: 'MENUE-MATRIX.jpg', display: 'Matrix/Nadel Drucker', active: true },
    { value: 'MOBILE', img: 'MENUE-MOBILE.jpg', display: 'Mobile Drucker', active: true },
    { value: 'PLOTTER', img: 'MENUE-PLOTTER.jpg', display: 'Plotter', active: true },
    { value: 'POS', img: 'MENUE-POS.jpg', display: 'POS Drucker', active: true },
    { value: 'ZEILEN', img: 'MENUE-ZEILEN.jpg', display: 'Zeilen-Drucker', active: true }
];

var manufacturer = [];
function buildmanufacturer() {
    return [
        { value: 'all', display: texts[lang]['Alle'] + ' <img style="height: 20px; float:right;" src="../images/other/plicht1.png" alt="" onMouseOver="return Tip(\'' + texts[lang]['Auswahl: Hersteller Info'] + '\', TITLE, \'' + texts[lang]['Auswahl: Hersteller'] + '\');" onMouseOut="UnTip();">', active: true },
        { value: 'Brother', display: 'Brother', active: true },
        { value: 'Canon', display: 'Canon', active: true },
        { value: 'Epson', display: 'Epson', active: true },
        { value: 'HP', display: 'HP', active: true },
        { value: 'Kyocera', display: 'Kyocera', active: true },
        { value: 'Lexmark', display: 'Lexmark', active: true },
        { value: 'OKI', display: 'OKI', active: true },
        { value: 'Ricoh', display: 'Ricoh', active: true },
        { value: 'Samsung', display: 'Samsung', active: true },
        { value: 'Xerox', display: 'Xerox', active: true }
    ];
}

//Drucker Optionen
var options = {};
function buildoptions() {
    return {
        //Standardoptionen
        mode: [
            { value: 'LA', display: 'Laser <img style="height: 20px; float:right;" src="../images/other/plicht2.png" alt="" onMouseOver="return Tip(\'' + texts[lang]['Auswahl: Laser oder Tinte Info'] + '\', TITLE, \'' + texts[lang]['Auswahl: Laser oder Tinte'] + '\');" onMouseOut="UnTip();">', disable: 'TI', topVal: false },
            { value: 'TI', display: texts[lang]['Tinte'], disable: 'LA', topVal: false }
        ],
        color: [
            { value: 'CO', display: 'Color <img style="height: 20px; float:right;" src="../images/other/plicht3.png" alt="" onMouseOver="return Tip(\'' +  texts[lang]['Auswahl: Color oder Mono Info'] + '\', TITLE, \''+  texts[lang]['Auswahl: Color oder Mono'] + '\');" onMouseOut="UnTip();">', disable: 'SW', topVal: false },
            { value: 'SW', display: 'Mono/sw', disable: 'CO', topVal: false }
        ],
        pSize: [
            { value: 'A4', display: 'A4 <img style="height: 20px; float:right;" src="../images/other/plicht4.png" alt="" onMouseOver="return Tip(\'' + texts[lang]['Auswahl: DIN-A4 oder A3 Info'] + '\', TITLE, \''+ texts[lang]['Auswahl: DIN-A4 oder A3'] + '\');" onMouseOut="UnTip();">', disable: 'A3', topVal: false },
            { value: 'A3', display: 'A3', disable: 'A4', topVal: false }
        ],
        //Nur Drucken
        printOnly: [
            {
                value: 'DR',
                display: '<u><strong>' + texts[lang]["Nur Drucken"] + '</strong></u><br> <span>' + texts[lang]["mindestens mit:"] + '</span> <img style="height: 20px; float:right; position:relative; top: -15px; right: +1px;" src="../images/other/A.png" alt="" onMouseOver="return Tip(\'' + texts[lang]['Auswahl: Nur Drucken Info'] + '\', TITLE, \'' + texts[lang]['Auswahl: Nur Drucken'] + '\');" onMouseOut="UnTip();">',
                group: 'printOnly',
                disableGroup: 'multi',
                topVal: true
            },
            {
                value: 'LN',
                display: texts[lang]['LAN (Kabel)'],
                helpTitle: texts[lang]["Auswahl: LAN (Local Area Network)"],
                help: texts[lang]["Auswahl: LAN (Local Area Network) Info"],
                group: 'printOnly',
                disableGroup: 'multi',
                topVal: false
            },
            {
                value: 'WL',
                display: texts[lang]['WLAN (Funk)'],
                helpTitle: texts[lang]["Auswahl: WLAN (kabellose Funkverbindung)"],
                help: texts[lang]["Auswahl: WLAN (kabellose Funkverbindung) Info"],
                group: 'printOnly',
                disableGroup: 'multi',
                topVal: false
            },
            {
                value: 'ZS',
                display: texts[lang]['Zusatzfach oder Option'],
                helpTitle: texts[lang]["Auswahl: Zusatzfach oder Option"],
                help: texts[lang]["Auswahl: Zusatzfach oder Option Info"],
                group: 'printOnly',
                disableGroup: 'multi',
                topVal: false
            },
            {
                value: 'DP',
                display: texts[lang]['Duplexeinheit'],
                helpTitle: texts[lang]["Auswahl: Duplexeinheit"],
                help: texts[lang]["Auswahl: Duplexeinheit Info"],
                group: 'printOnly',
                disableGroup: 'multi',
                topVal: false
            }
        ],
        //Multifunktion
        multi: [
            {
                value: 'MF',
                display: '<u><strong>' + texts[lang]["Multifunktion"] + '</strong></u><span style="padding-left: 21px; text-decoration: none;"><br>' + texts[lang]['mindestens mit:'] + '</span> <img style="height: 20px; float:right; position:relative; top: -15px; right: +1px;" src="../images/other/B.png" alt="" onMouseOver="return Tip(\'' + texts[lang]["Auswahl: Multifunktion Info"] + '\', TITLE, \'' + texts[lang]["Auswahl: Multifunktion"] + '\');" onMouseOut="UnTip();">',
                group: 'multi',
                disableGroup: 'printOnly',
                topVal: true
            },
            {
                value: 'FAX',
                display: texts[lang]['Fax'],
                helpTitle: texts[lang]["Auswahl: Fax"],
                help: texts[lang]["Auswahl: Fax Info"],
                group: 'multi',
                disableGroup: 'printOnly',
                topVal: false
            },
            {
                value: 'LN',
                display: 'LAN',
                group: 'multi',
                disableGroup: 'printOnly',
                topVal: false
            },
            {
                value: 'WL',
                display: 'WLAN',
                group: 'multi',
                disableGroup: 'printOnly',
                topVal: false
            },
            {
                value: 'ZS',
                display: texts[lang]['Zusatzfach oder Option'],
                group: 'multi',
                disableGroup: 'printOnly',
                topVal: false
            },
            {
                value: 'DP',
                display: texts[lang]['Duplexeinheit'],
                group: 'multi',
                disableGroup: 'printOnly',
                topVal: false
            },
            {
                value: 'ADF',
                display: texts[lang]['ADF autom.Vorl.-Einzug'],
                helpTitle: texts[lang]["Auswahl: ADF (automatischer Dokumenteneinzug)"],
                help: texts[lang]["Auswahl: ADF (automatischer Dokumenteneinzug) Info"],
                group: 'multi',
                disableGroup: 'printOnly',
                topVal: false
            }
        ],
        garantie: [
            { value: 'head', display: '<span style="font-size: 12px; font-weight:bold;">' + texts[lang]['Grund Garantie'] + ' </span><img src="../images/other/infob.gif"  onMouseOver="return Tip(\'' + texts[lang]["Grund Garantie Info Text"] + '\', TITLE, \'' + texts[lang]["Grund Garantie Info"] + '\');" onMouseOut="UnTip();" alt="" align="right" style="position: relative;"><br>&gt; 1 ' + texts[lang]['Jahr'] },
            { value: "col-header", display: "Retour" },
            { value: "col-header", display: texts[lang]['vor Ort'] },
            { value: '1J', display: '1 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,3VO,4VO,5VO,2J,3J,4J,5J', topVal: false, disabled: true },
            { value: '1VO', display: '1 ' + texts[lang]['Jhr.'] + ' ', disable: '2VO,3VO,4VO,5VO,1J,2J,3J,4J,5J', topVal: false },
            { value: '2J', display: '2 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,3VO,4VO,5VO,1J,3J,4J,5J', topVal: false },
            { value: '2VO', display: '2 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,3VO,4VO,5VO,1J,2J,3J,4J,5J', topVal: false },
            { value: '3J', display: '3 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,3VO,4VO,5VO,1J,2J,4J,5J', topVal: false },
            { value: '3VO', display: '3 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,4VO,5VO,1J,2J,3J,4J,5J', topVal: false },
            { value: '4J', display: '4 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,3VO,4VO,5VO,1J,2J,3J,5J', topVal: false },
            { value: '4VO', display: '4 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,3VO,5VO,1J,2J,3J,4J,5J', topVal: false },
            { value: '5J', display: '5 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,3VO,4VO,5VO,1J,2J,3J,4J', topVal: false },
            { value: '5VO', display: '5 ' + texts[lang]['Jhr.'] + ' ', disable: '1VO,2VO,3VO,4VO,1J,2J,3J,4J,5J', topVal: false }

        ],
        printspeed: [
            {
                value: 'head',
                display: '<span style="font-size: 12px; font-weight:bold;">' + texts[lang]["Drucktempo"] + '<img style="margin-left: 5px;" align="right" src="../images/other/infob.gif" width="24" height="24" onMouseOver=\'return Tip("' + texts[lang]["Auswahl: Drucktempo Info"] + '", TITLE, "' + texts[lang]["Auswahl: Drucktempo"] + '");\' onMouseOut="UnTip();" />' + '</span><br>'
                + texts[lang]['bis zu Seiten pro Min.']
            },
            { value: "col-header", display: "SW" },
            { value: "col-header", display: "Col" },
            { value: 'BK10', display: '10 ', disable: 'BK20,BK30,BK40,BK50,BK60', topVal: false },
            { value: 'CL10', display: '10', disable: 'CL20,CL30,CL40,CL50,CL60', topVal: false },
            { value: 'BK20', display: '20', disable: 'BK10,BK30,BK40,BK50,BK60', topVal: false },
            { value: 'CL20', display: '20', disable: 'CL10,CL30,CL40,CL50,CL60', topVal: false },
            { value: 'BK30', display: '30', disable: 'BK10,BK20,BK40,BK50,BK60', topVal: false },
            { value: 'CL30', display: '30', disable: 'CL10,CL20,CL40,CL50,CL60', topVal: false },
            { value: 'BK40', display: '40', disable: 'BK10,BK20,BK30,BK50,BK60', topVal: false },
            { value: 'CL40', display: '40', disable: 'CL10,CL20,CL30,CL50,CL60', topVal: false },
            { value: 'BK50', display: '50', disable: 'BK10,BK20,BK30,BK40,BK60', topVal: false },
            { value: 'CL50', display: '50', disable: 'CL10,CL20,CL30,CL40,CL60', topVal: false },
            { value: 'BK60', display: '60', disable: 'BK10,BK20,BK30,BK40,BK50', topVal: false },
            { value: 'CL60', display: '60', disable: 'CL10,CL20,CL30,CL40,CL50', topVal: false }
        ]
    };
}

var sort = [];
function getSort() {
    return [
        { value: 'PRICE', display: texts[lang]['Preis'], active: true },
        { value: 'ERG1', display: texts[lang]['Hersteller'], active: true },
       { value: 'TB', display: texts[lang]['gr&ouml;&szlig;te Tonerkapazit&auml;t schwarz'], active: true }
    ];
}

// TB (Tonerkapazit&auml;t schwarz) aus Druckoption oder Detail lesen
function getTBFromRow(row) {
    // Erwartete neue Felder aus ajaxsearch.ipl:
    // row[14] = DRUCKOPTION (enth&auml;lt TB=####), row[15] = TB Zahl
    try {
        if (row.length > 15 && row[15] !== undefined && row[15] !== null) {
            var v = parseInt(String(row[15]).replace(/[^\d]/g, ''), 10);
            if (!isNaN(v) && v > 0) return v;
        }
        var s = "";
        if (row.length > 14 && row[14]) s = String(row[14]);
        else if (row.length > 5 && row[5]) s = String(row[5]);
        var m = s.match(/TB\s*=\s*([\d\.,]+)/i);
        if (m) {
             var n = parseInt(m[1].replace(/[^\d]/g, ''), 10);
            if (!isNaN(n) && n > 0) return n;
        }
    } catch (e) { }
    return -1;
}
function getTBSortValue(row) {
    var tb = getTBFromRow(row);
    if (tb < 0) return null;
    return tb;
}
//Preisbereiche

var prices = [
    { low: 1, high: 100, display: "&le;100 &euro;: ", display_en: "up to 100 &euro;: ", count: 0 },
    { low: 101, high: 200, display: "101-200 &euro;: ", display_en: "101 to 200 &euro;: ", count: 0 },
    { low: 201, high: 300, display: "201-300 &euro;: ", display_en: "201 to 300 &euro;: ", count: 0 },
    { low: 301, high: 400, display: "301-400 &euro;: ", display_en: "301 to 400 &euro;: ", count: 0 },
    { low: 401, high: 500, display: "401-500 &euro;: ", display_en: "401 to 500 &euro;: ", count: 0 },
    { low: 501, high: 9999999, display: "&gt;500 &euro;: ", display_en: "&gt; 500 &euro;: ", count: 0 }
];

function buildForm() {
    // Fomular 3-Spaltig
    //    HERSTELLER                  OPTIONEN (FARBE / ART / SIZE)                   MULTI / NUR DRUCKEN

    var col1_manufacturer = "";        // Hersteller
    var col2_options = "";        // Zweite Splate: Optionsspalte
    var col3_options = "";        // Dritte Spalte: Optionsspalte
    var col4_sort = "";        // Vierte Spalte. Sortierung

    if (debug) alert('Anzahl Hersteller:' + manufacturer.length);  //Debug

    //Anfang Hersteller
    col1_manufacturer = '<div class="row"><div class="col-md-2"><div id="manufacturer" class="panel panel-default">';
    for (var i = 0; i < manufacturer.length; i++) {
        var man = manufacturer[i];
        if (man.active) {
            var input = '<div class="checkbox"><input id="' + man.value + '" onClick="detailsearch:change(\'' + 'manufacturer' + '\',\'' + man.value + '\')" type="checkbox" name:"' + man.value + '"><label for="' + man.value + '" class="man">' + man.display + '</label></div>';
            if (man.value == 'all') {
                input = '<div class="checkbox"><input type="checkbox" id="all" onClick="selectAll();"><label for="all" class="all">' + man.display + '</label></div>';
            }
            col1_manufacturer += input;
        }
    }
    col1_manufacturer += '</div></div>';
    //Ende Hersteller

    col1_garantie = '<div class="col-md-3"><div class="panel panel-default" id="dr_garantie">';
    col1_garantie += render_Option_twoCol('garantie');
    col1_garantie += '</div></div>';

    col4b_printspeed = '<div class="col-md-2"><div class="panel panel-default" id="dr_printspeed">';
    col4b_printspeed += render_Option_twoCol('printspeed');
    col4b_printspeed += '</div></div>';
    //Anfang Optionsspalte 1
    //Erste Tabelle Druckermodus
    col2_mode = '<div class="col-md-2"><div class="panel panel-default" id="dr_mode">';
    col2_mode += render_Option('mode');
    col2_mode += '</div>';

    //Zweite Tabelle DruckerColor
    col2_color = '<div class="panel panel-default" id="dr_color">';
    col2_color += render_Option('color');
    col2_color += '</div>';

    //Dritte Tabelle DruckerSize
    col2_size = '<div class="panel panel-default" id="dr_pSize">';
    col2_size += render_Option('pSize');
    col2_size += '</div></div>';

    //Anfang 2. Optionsspalte!

    //Nur Drucken
    col3_printOnly = '<div class="col-md-3"><div class="panel panel-default" id="dr_printOnly">';
    col3_printOnly += render_Option('printOnly');
    col3_printOnly += '</div>';

    //Multifunktion
    col3_multi = '<div class="panel panel-default" id="dr_multi">';
    col3_multi += render_Option('multi');
    col3_multi += '</div></div>';

    //Sortierfelder bilden!
    col4_sort = '<div class="panel panel-default" id="dr_sort">';
    for (var i = 0; i < sort.length; i++) {
        if (sort[i].active) {
            col4_sort += '<div class="checkbox"><input type="checkbox" id="' + sort[i].value + '" name="' + sort[i].value + '" onClick="sortChange(\'' + sort[i].value + '\')"><label for="' +  sort[i].value + '"> ' + sort[i].display + '</label></div>';
        }
    }
    //Sortierrichtung
    col4_sort += '<tr><td onMouseOver="setClass(\'over\', this);" onMouseOut="setClass(\'out\', this);" class="sort_cell" onClick="changeSortDirection()"><img id="sortImg"  src="../images/sort/' + std_sortDirection + '.gif"><span class="sortDirText">' + texts[lang]['Sortierrichtung'] + '</span></td></tr>';
    col4_sort += '</div>';
    //Alles in einer Gesamttabelle vereinen!
    var html = col1_manufacturer + col2_mode + col2_color + col2_size + col3_printOnly + col3_multi + col4b_printspeed + col1_garantie + col4_sort + '</div>' + '<div id="loading"><span id="text">Suche Drucker...</span><br><img class="loading_pic" src="../images/loading.gif" ></div>';
    if (!search_auto) {
        html += '<button onClick="start_search()">Suche starten</button>';
    }

    return html;
}


function init() {
    if (document.location.href.match(/lang=en/)) {
        lang = 'en';
    } else {
        lang = 'de';
    }

    manufacturer = buildmanufacturer();
    sort = getSort();
    options = buildoptions();

    var form = buildForm();
    document.getElementById('detail_search').innerHTML = form; //test
    document.getElementById('detail_search_result').innerHTML = "";
    document.getElementById('pflicht').style.visibility = 'visible';
    document.getElementById('count').innerHTML = '';
    document.getElementById('detail_search_result').style.display = 'block';

    if (document.getElementById('detailsearch_wrap')) {
        document.getElementById('detailsearch_wrap').style.display = 'block';
    }

    if (document.getElementById('h_profisuche')) {
        document.getElementById('h_profisuche').innerHTML = texts[lang]["Drucker-Profisuche + Druckkostenrechner"];
    }
}

function render_Option(option) {
    var o = eval('options.' + option);
    var ret = "";
    for (var i = 0; i < o.length; i++) {
        var opt = o[i];
        var cl;
        var id = option + '_' + opt.value;
        opt.topVal ? cl = 'topOption' : cl = ' ';

        var helpText = opt.helpTitle ?? "Info: ";
        var helpBox = opt.help ? `<img style="margin-left: 5px;" src="../images/other/infob.gif" width="12" height="12" onMouseOver='return Tip("${opt.help}", TITLE, "${helpText}");' onMouseOut="UnTip();" />` : "";
        ret += `<div class="checkbox"><input id="${id}" onClick="detailsearch:change('${option}', '${opt.value}')" type="checkbox" name="${opt.value}"><label for="${id}" class="${cl}"> ` + opt.display + helpBox + '</label></div>';
    }

    return ret;
}

function render_Option_twoCol(option) {
    var o = eval('options.' + option);
    var ret = "";
    for (var i = 0; i < o.length; i++) {
        if (i == 0) {
            ret += '<div style="display: flex; max-width: 190px; justify-content: space-between; padding: 0 5px;">';
        }

        if (i != 0 && i % 2 != 0) {
            ret += '<div  style="display: flex; max-width: 190px; justify-content: space-between; padding: 0 5px;">';
        }

        var opt = o[i];
        var cl;
        opt.topVal ? cl = 'topOption' : cl = ' ';

        if (opt.value == 'head') {
            ret += '<div class="dr_head" style="width: 100%">' + opt.display + '</div>';
        }
        else if (opt.value == 'col-header') {
            ret += '<span style="margin-top: 20px;">' + opt.display + '</span>';
        }
        else {
            var disabled = "";
            if (typeof (opt.disabled) != "undefined") {
                disabled = "disabled";
            }

            var id = option + '_' + opt.value;

            ret += '<div><input' + disabled + ' id="' + id + '" onclick="detailsearch:change(\'' + option + '\',\'' + opt.value + '\')" type="checkbox" name="' + opt.value + '"><label for="' + id + '" class="' + cl + '" style="font-weight: normal; padding-left: 5px;"> ' + opt.display + '</label></div>';
        }
        if (i % 2 == 0) {
            ret += '</div>';
        }
    }

    return ret;
}

function change(mode, id) {
    // Ist ein topValue oder nicht?


    if (mode != 'manufacturer') {
        var o = eval('options.' + mode);

        var isTopVal = false;
        for (var i = 0; i < o.length; i++) {
            if (o[i].value == id && o[i].topVal == true) {
                isTopVal = true;
                if (!document.getElementById(mode + "_" + o[i].value).checked) {
                    //Alle IDs die zu dieser Topval geh&ouml;ren auch deselektieren!
                    for (var x = 0; x < o.length; x++) {
                        if (o[x].topVal == false) {
                            document.getElementById(mode + "_" + o[x].value).checked = false;
                        }
                    }
                }
            }
        }
        if (!isTopVal) { // TopVal auch selecktieren
            for (var i = 0; i < o.length; i++) {
                if (o[i].topVal == true) {
                    if (document.getElementById(mode + '_' + id).checked) {
                        document.getElementById(mode + "_" + o[i].value).checked = true;
                    }
                }
            }
        }

        var checked = document.getElementById(mode + '_' + id).checked;
        if (debug) alert(mode);

        if (id != "LA" && id != "TI") {
            enable(mode, id, checked);
        }

    } else {
        document.getElementById('all').checked = false;
    }
    if (search_auto) { start_search() }
}


function enable(mode, id, checked) {
    //Wenn checked == true alle Abh&auml;ngigkeiten deaktivieren!
    //Wenn checked == false alle Abh&auml;ngigkeiten wieder aktivieren!
    if (debug) alert('enable');
    var obj = eval('options.' + mode);

    dkr_enabled = true;

    for (var i = 0; i < obj.length; i++) {
        if (obj[i].value == id) {
            //Objekt gefunden
            // Unterscheidung: bei disable nur ein Element deaktivieren, bei disableGroup ganze Gruppe deaktivieren
            if (obj[i].disable) {
                if (debug) alert('Einzeln deaktivieren/aktivieren');
                var display = "inline";
                checked ? display = "hidden" : display = "visible";


                var objects = obj[i].disable.split(',');
                for (var y = 0; y < objects.length; y++) {
                    document.getElementById(mode + '_' + objects[y]).disabled = checked;
                    document.getElementById(mode + '_' + objects[y]).style.visibility = display;
                }
            }
            else if (obj[i].disableGroup) {
                if (debug) alert('Gruppe deaktivien/aktivieren');
                //Gruppe deaktivieren
                var DisGrp = obj[i].disableGroup;
                var Grp = obj[i].group;
                var GrpObj = eval('options.' + Grp);
                for (var m = 0; m < GrpObj.length; m++) {
                    var c = Grp + '_' + GrpObj[m].value;
                    if (document.getElementById(c).checked) {
                        checked = true;
                    }
                }
                var disObj = eval('options.' + DisGrp);
                for (var j = 0; j < disObj.length; j++) {
                    var t = DisGrp + '_' + disObj[j].value;
                    if (debug) alert(t);
                    document.getElementById(t).disabled = checked;
                    checked ? display = "hidden" : display = "visible";
                    document.getElementById(t).style.visibility = display;
                    //NICHT AKTIVIEREN WENN NOCH EIN ELEMENT AKTIVIERT IST!
                }
            }
        }
    }
}

function selectAll() {
    var checked = document.getElementById('all').checked;
    for (var i = 0; i < manufacturer.length; i++) {
        var man = manufacturer[i];
        document.getElementById(man.value).checked = checked;
    }
    start_search();
}

function start_search(price_low, price_high, bGroup) {
    if (debug) alert(price_low + " " + price_high);
    checkedItems = [];
    var s_manufacturer = [];
    var s_mode = [];
    var s_color = [];
    var s_pSize = [];
    var s_printOnly = [];
    var s_multi = [];
    var s_garantie = [];
    var s_printspeed = [];
    var s_options = [];
    var s_sort = [];

    //Alle gew&auml;hlen Hersteller holen!
    for (var i = 0; i < manufacturer.length; i++) {
        var man = manufacturer[i];
        if (document.getElementById(man.value).checked) {
            s_manufacturer.push(man.value);
        }
    }
    //Alle Artikeloptionen holen!
    //mode
    for (var i = 0; i < options.mode.length; i++) {
        var opt = options.mode[i];
        if (document.getElementById("mode_" + opt.value).checked) {
            s_mode.push(opt.value);
            s_options.push(opt.value);
        }
    }
    //color
    for (var i = 0; i < options.color.length; i++) {
        var opt = options.color[i];
        if (document.getElementById("color_" + opt.value).checked) {
            s_color.push(opt.value);
            s_options.push(opt.value);
        }
    }

    //pSize
    for (var i = 0; i < options.pSize.length; i++) {
        var opt = options.pSize[i];
        if (document.getElementById("pSize_" + opt.value).checked) {
            s_pSize.push(opt.value);
            s_options.push(opt.value);
        }
    }

    //printOnly
    for (var i = 0; i < options.printOnly.length; i++) {
        var opt = options.printOnly[i];
        if (document.getElementById("printOnly_" + opt.value).checked) {
            s_printOnly.push(opt.value);
            s_options.push(opt.value);
        }
    }

    //multi
    for (var i = 0; i < options.multi.length; i++) {
        var opt = options.multi[i];
        if (document.getElementById("multi_" + opt.value).checked) {
            s_multi.push(opt.value);
            s_options.push(opt.value);
        }
    }

    // TZ: TB-Sort nur erlauben, wenn ausschlieÃŸlich LA gewÃ¤hlt ist (nicht TI)
    try { if (typeof _tzUpdateTBSortAvailability === 'function') _tzUpdateTBSortAvailability(); } catch (e) {}

    //sort
    tb_sort_active = false;
    tb_sort_dir = 'DESC';

    var tbChecked = false;
    for (var i = 0; i < sort.length; i++) {
        var opt = sort[i];
        if (document.getElementById(opt.value).checked) {
            if (opt.value == 'TB') {
                tbChecked = true;
            } else {
                s_sort.push(opt.value);
            }
        }
    }

    // TB Sortierung ist nur client-seitig; ans Backend wird PRICE geschickt (damit keine SQL-Fehler passieren)
    if (tbChecked) {
        tb_sort_active = true;
        tb_sort_dir = 'DESC';
        

        s_sort = ['PRICE'];
    }

    // Falls gar keine Sortierung gew&auml;hlt ist, Backend stabil mit PRICE laufen lassen (UI bleibt "nichts angehakt")
    if (!tb_sort_active && s_sort.length == 0) {
        s_sort = ['PRICE'];
    }

    //garantie
    for (var i = 0; i < options.garantie.length; i++) {
        var opt = options.garantie[i];
        if (opt.value == 'head' || opt.value == 'col-header') {
            continue;
        }
        if (document.getElementById("garantie_" + opt.value)?.checked) {
            s_garantie.push(opt.value);
            s_options.push(opt.value);
        }
    }

    //printspeed
    for (var i = 0; i < options.printspeed.length; i++) {
        var opt = options.printspeed[i];
        if (opt.value == 'head' || opt.value == 'col-header') {
            continue;
        }
        if (document.getElementById("printspeed_" + opt.value).checked) {
            s_printspeed.push(opt.value);
            s_options.push(opt.value);
        }
    }

    if (debug) {
        alert(s_manufacturer);
        alert(s_mode);
        alert(s_color);
        alert(s_pSize);
        alert(s_printOnly);
        alert(s_multi);
    }

    var c = 0;
    var complete = true;
    if (s_manufacturer.length) {
        document.getElementById('manufacturer').style.background = '#FFFFFF';
    } else {
        document.getElementById('manufacturer').style.background = '#FFECEC';
        complete = false;
    }
    if (s_mode.length) {
        document.getElementById('dr_mode').style.background = '#FFFFFF';
    }
    else {
        document.getElementById('dr_mode').style.background = '#FFECEC';
        complete = false;
    }

    if (s_color.length) {
        document.getElementById('dr_color').style.background = '#FFFFFF';
    } else {
        document.getElementById('dr_color').style.background = '#FFECEC';
        complete = false;
    }

    if (s_pSize.length) {
        document.getElementById('dr_pSize').style.background = '#FFFFFF';
    } else {
        document.getElementById('dr_pSize').style.background = '#FFECEC';
        complete = false;
    }

    if (s_printOnly.length) { c = c + s_printOnly.length }
    if (s_multi.length) { c = c + s_multi.length }

    if (debug) alert(c);

    if (!complete) { return; }
    //Standardsuche
    if (s_sort.length == 0) {
        s_sort.push('PRICE');
        document.getElementById('PRICE').checked = true;
        document.getElementById('ERG1').style.visibility = 'hidden';
    }


    document.getElementById('detail_search_result').innerHTML = "";
    // Ab hier Loading einblenden!
    document.getElementById('loading').style.visibility = "visible";
    document.getElementById('count').style.visibility = "hidden";
    //    document.getElementById('disp_sort').style.visibility="hidden";
    document.getElementById('druckkosten').style.visibility = "hidden";
    document.getElementById('druckkosten_auswahl_aufheben').style.visibility = "hidden";



    var postdata = {
        method: 'getResults',
        id: 0,
        params: [s_manufacturer, s_options, s_sort, std_sortDirection, price_low, price_high]
    };
    if (debug) alert(postdata.params);

    try {
        req = new HTTP.Request(
            {
                uri: myinterfaceDKRold,
                postbody: JSON.stringify(postdata),
                onSuccess: function (trans) {
                    var data;
                    try {
                        data = eval('(' + trans.responseText + ')'); // JSON "parsen"
                    } catch (e) {
                        return;
                    }
                    start_search_handleSuccess(data, bGroup);
                }
            });
    }
    catch (e) {
        return;
    }
}

function onSelectPrinterForComparisonClicked(itemId) {
    var checkBox = document.querySelector("input#druckkosten_" + itemId);
    var topBar = document.querySelector("div.artHead." + itemId);

    if (!checkBox || !topBar) { return; }

    checkBox.click();

    if (checkBox.checked) {
        topBar.classList.add("printerSelected");
    } else {
        topBar.classList.remove("printerSelected");
    }
}


function start_search_handleSuccess(data, bGroup, id) {
    checkedItems = [];

    if (bGroup != 1) {
        html_prices = "";
        for (var i = 0; i < prices.length; i++) {
            prices[i].count = 0;
        }
    }
    var call = data['_call'];
    var result = data['_data'];
    var count = data['_cou'];
    var html = '';

    // TB-Badge nur anzeigen, wenn LA aktiv UND TB-Sort (X) aktiv ist
var tb_show_badge = false;
try {
    tb_show_badge =
        (document.getElementById('mode_LA') && document.getElementById('mode_LA').checked)
        && tb_sort_active;
} catch (e) { tb_show_badge = false; }


    // Client-Sortierung nach TB (Tonerkapazit&auml;t schwarz)
    if (tb_sort_active && result && result.length) {
        try {
            result.sort(function(a, b) {
                var ta = getTBFromRow(a);
                var tb = getTBFromRow(b);

                // fehlende Werte nach hinten
                if (ta < 0 && tb < 0) return 0;
                if (ta < 0) return 1;
                if (tb < 0) return -1;

               var va = getTBSortValue(a);
                var vb = getTBSortValue(b);
                 if (va !== null && vb !== null && va !== vb) {
                    return (tb_sort_dir === 'ASC') ? (va - vb) : (vb - va);
                }

                // Tie-breaker: Preis
                var pa = parseInt(a[9] || 0, 10);
                var pb = parseInt(b[9] || 0, 10);
                if (pa !== pb) return pa - pb;

                // Tie-breaker: ID
                return String(a[0]).localeCompare(String(b[0]));
            });
        } catch (e) { }
    }


    for (var i = 0; i < result.length; i++) {
        var itemid = result[i][0];
        var descr = result[i][1];
        var price = result[i][2];
        var img = result[i][3];
        var erg1 = result[i][4];
        var detail = result[i][5];
        var pgid = result[i][6];
        var session = result[i][7];
        var path = result[i][8];
        var price_int = result[i][9];
        var pr_brutto = result[i][10];
        var v_sort = result[i][11];
        var stock = result[i][12];
        var printertype = result[i][13];

        detail = detail.replace("@", "");
      var tbValue = getTBFromRow(result[i]);
        var tbLabel = "";
        if (tb_sort_active && tbValue > 0) {
            tbLabel = ' <span class="tb-capacity">(TB=' + tbValue + ')</span>';
        }
        // TB-Badge (unten links) - ohne Layoutverschiebung (absolute Position)
        var tbBadge = (tb_show_badge ? _tzBuildTBBadge(tbValue) : '');
					var disp_sort = "";
            if(v_sort == 'PRICE'){
                    disp_sort = texts[lang]['Nach Preis sortiert'];
            }else{
                    disp_sort = texts[lang]['Nach Herstellern sortiert'];
            }

        //Preisgruppe suchen
        findPriceGroup(price_int);

        var dlink = '<a class="dlink" href="' + path + '?showd' + pgid + '!0,' + session + ',' + itemid + '" target=_"blank">[mehr]</a>';

        var dlink2 = '<a class="dlink2" href="' + path + '?showd' + pgid + '!0,' + session + ',' + itemid + '" target=_"blank">' + texts[lang]['...mehr Details und Zubeh&ouml;r'] + '</a>';

        var placecart = '<input size="4" value="1" name="a__' + itemid + '" id="a__' + itemid + '" style="border: 1px solid black; margin: 8px 8px 2px 8px; text-align: center;">';




        var favadd = "";
        if (fav == true) {
            favadd = '<a href="javascript:void(0);" onClick="intoFav(\'' + path + '\',' + pgid + ',' + session + ',\'' + itemid + '\');"><img src="../images/other/btn_merken.gif" ></a>';

        }


        var dkr = (dkr_enabled ? '' : 'display:none;');

        html += '<div class="articleBox margin-bottom-10">';
        html += '<div class="col-md-12 col-sm-12 col-xs-12 clickable artHead ' + itemid + '" onclick="onSelectPrinterForComparisonClicked(\'' + itemid + '\')" style="background:#555; color:#fff; padding:6px 10px; font-size:10pt;">'
     + '<span style="font-weight:bold;">' + descr + '</span> '
     + dlink2
     + '<label for="druckkosten_' + itemid + '" class="pull-right" style="margin-left:5px;' + dkr + '; color:#fff;">' + texts[lang]['Zum Vergleich hinzu'] + '</label>'
     + '<input class="druckkosten pull-right" data-itemid="' + itemid + '" id="druckkosten_' + itemid + '" style="' + dkr + '" type="checkbox">'
     + '</div>';
html += '<div class="row">';
        html += '<div class="col-md-2 col-sm-4 col-xs-6 margin-top-10 margin-bottom-10" style="padding-left:30px; text-align: center; position:relative;">' + itemid + '<img src="../images/herstellerlogos/' + erg1 + '.jpg" alt="' + erg1 + '">' + getStock(stock) + '<p class="deliveryTrafficLight">Lieferampel</p><a href="http://__xxpath__?show1200114773,__xxsession__" target="_blank" class="shippingInfo">Versandinfo</a>' + tbBadge + '</div>';
        html += '<div class="col-md-3 col-sm-4 col-xs-6 margin-top-10 text-center"><img src=\"../' + img + '\"></div>';
        html += '<div class="col-md-5 col-sm-4 col-xs-6 margin-top-10">' + detail + dlink + '</div>';
        html += '<div class="col-md-2 col-sm-4 col-xs-6 text-center margin-top-20 margin-bottom-10"><div style="font-weight: bold;">' + price + '</div><div style="color:#B30000; font-size: smaller;font-weight:bold;">( ' + pr_brutto + '&nbsp;brutto )</div>' + placecart + '<a href="javascript:void(0);" onClick="intoCart(\'' + path + '\',' + pgid + ',' + session + ',\'' + itemid + '\',\'' + descr + '\');"><br><img src="../images/other/warenkorb_art.gif"  class="detailsearch_cart"></a></div></div>';
        html += '<div class="row ' + printertype + '"><div class="col-md-12"></div></div></div>';
    }

    if (result.length < 1) {
        html += '<div class="row"><div class="col-md-12 col-sm-12 col-xs-12">F&uuml;r Ihre Anfrage sind leider zur Zeit keine Modelle verf&uuml;gbar!</div></div>';
    }

    if (bGroup != 1) {
        html_prices = buildPriceGroup();
    }

    //Sortierung herausfinden
    document.getElementById('detail_prices').innerHTML = html_prices;
    document.getElementById('detail_search_result').innerHTML = html;
    document.getElementById('count').innerHTML = count + ' ' + texts[lang]['Drucker gefunden'];
    //  document.getElementById('disp_sort').innerHTML = disp_sort;
    document.getElementById('count').style.visibility = "visible";
    //  document.getElementById('disp_sort').style.visibility="visible";
    if (dkr_enabled) {
        document.getElementById('druckkosten').style.visibility = "visible";

        document.getElementById('druckkosten_auswahl_aufheben').style.visibility = "visible";
        document.getElementById('druckkosten_select_all').style.display = "block";
    }

    // Loading wieder ausblenden!
    document.getElementById('loading').style.visibility = "hidden";
    search_started = true;

    if (id) {
        for (var i = 0; i < printmenu.length; i++) {
            var name = " ";
            if (printmenu[i].value == id) {
                name = printmenu[i].display;

                if (document.getElementById('h_profisuche')) {
                    document.getElementById('h_profisuche').innerHTML = name;
                }

                document.getElementById('pflicht').style.visibility = 'hidden';

            }
        }
    } else {
        if (document.getElementById('h_profisuche')) {
            document.getElementById('h_profisuche').innerHTML = texts[lang]['Drucker-Profisuche + Druckkostenrechner'];
        }

        document.getElementById('pflicht').style.visibility = 'visible';
    }

}

function buildPriceGroup() {
    var html = "";
    html += '<table style="width: 180px; display: inline;" class="pricecontainer"><tr>';
    for (var i = 0; i < prices.length; i++) {
        if (lang == 'de') {
            var display = prices[i].display;
        } else {
            var display = prices[i].display_en;
        }
        var count = prices[i].count;
        var low = prices[i].low;
        var high = prices[i].high;
        var sel = '<td align="right" onMouseOver="setClass(\'over\', this);" onMouseOut="setClass(\'out\', this);" class="over" onClick="start_search(' + low + "," + high + "," + 1 + ');">( ' + count + ' )</td>';
        if (count == 0) {
            sel = '<td align="right" style="color:#B30000">0</td>';
        }
        html += '<td align="right" style="color: black;">' + display + '</td>' + sel + '<td> &#9679; </td>';
        prices[i].count = 0;
    }
    html += '<td style="padding-left:10px;">&bull;</td><td class="price-reset" onclick="start_search();">Alle</td>';
    html += '</tr></table>';

    return html;
}


function findPriceGroup(price) {
    for (var i = 0; i < prices.length; i++) {
        if (price >= prices[i].low && price <= prices[i].high) {
            prices[i].count = prices[i].count + 1;
        }
    }
    if (debug) alert("1" + " " + prices[0].count);
    if (debug) alert("2" + " " + prices[1].count);
    if (debug) alert("3" + " " + prices[2].count);
    if (debug) alert("4" + " " + prices[3].count);
    if (debug) alert("5" + " " + prices[4].count);
}



function sortChange(id) {
    var el = document.getElementById(id);
    if (!el) return;

    // Radio-Verhalten: wenn eine Sortierung aktiviert wird, alle anderen deaktivieren
    if (el.checked) {
        for (var i = 0; i < sort.length; i++) {
            var sid = sort[i].value;
            if (sid !== id) {
                var other = document.getElementById(sid);
                if (other) other.checked = false;
            }
        }
    }

    if (search_auto) { start_search(); }
}


function changeSortDirection() {
    if (std_sortDirection == 'ASC') {
        std_sortDirection = 'DESC';
        document.getElementById('sortImg').src = '../images/sort/DESC.gif';
    }
    else if (std_sortDirection == 'DESC') {
        std_sortDirection = 'ASC';
        document.getElementById('sortImg').src = '../images/sort/ASC.gif';
    }
    var b = false;
    for (var i = 0; i < sort.length; i++) {
        var opt = sort[i];
        if (document.getElementById(opt.value).checked) {
            b = true;
        }
    }


    if (search_auto && b) { start_search() }
}

function setClass(cmd, it) {
    if (cmd == 'over') {
        it.style.cursor = 'pointer';
        it.style.background = '#67B4B4';
        it.style.color = 'black';
    }
    else if (cmd == 'out') {
        it.style.cursor = 'auto';
        it.style.background = 'none';
    }
}

function win(url) {
    // alert('fenster');
    var fenster = 0;
    fenster = window.open(url, "Tonerzentrale", "width=800,height=800,status=yes,scrollbars=yes,resizable=yes");
    fenster.focus();
}

function sort_katlines(col, dir) {
    var kat = document.getElementById('save_kat').value;
    selMenu(kat, col, dir);
}


function druckkosten() {
    checkedItems = [];
    $('.druckkosten').each(function (index, item) {
        if (item.checked === true) {
            checkedItems.push($(item).data().itemid);
        }
    });
    var url = "";
    if (lang == 'en') {
        url = myinterfaceDKRen;
    } else {
        url = myinterfaceDKR;
    }

    if (checkedItems.length) {
        var isColor = document.getElementById('color_CO').checked ? '1' : '0';
        window.open(url + '&lang=' + lang + '&color=' + isColor + '&ids=' + checkedItems.join(','), 'TonerzentraleDruckkostenrechner', "width=1280,height=1024,scrollbars=yes");
    } else {
        if (lang == 'en') {
            alert('Please choose printers to compare!');
        } else {
            alert('Sie haben noch keinen Drucker zum Vergleich ausgew&auml;hlt!');
        }
    }
}

function druckkosten_auswahl_aufheben() {
    var topBars = document.querySelectorAll("div.artHead");

    for (var topBar of topBars) {
        topBar.classList.remove("printerSelected");

        var checkbox = topBar.querySelector("input.druckkosten");
        checkbox.checked = false;
    }
}

function selectAllPrinters() {
    var topBars = document.querySelectorAll("div.artHead");

    for (var topBar of topBars) {
        topBar.classList.add("printerSelected");

        var checkbox = topBar.querySelector("input.druckkosten");
        checkbox.checked = true;
    }
}

function getStock(stock) {

    if (stock == 'GR') {
        return '<img width="60" height="18" class="ampel" src="../images/ampel/ampel_gr_ohne%20rahmen.png" alt="lieferbar" title="lieferbar"/>';
    } else if (stock == 'OR') {
        return '<img width="60" height="18" class="ampel" src="../images/ampel/ampel_or_ohne%20rahmen.png" alt="im Zulauf." title="im Zulauf"/>';
    } else if (stock == 'RT') {
        return '<img width="60" height="18" class="ampel" src="../images/ampel/ampel_rt_ohne rahmen.png" alt="Produkt eingestellt oder aktuell nicht lieferbar. M&ouml;gliche Alternativen bitte per Mail (Button oben) bei uns anfragen." title="Produkt eingestellt oder aktuell nicht lieferbar. M&ouml;gliche Alternativen bitte per Mail (Button oben) bei uns anfragen."/>';
    } else {
        return '';
    }
}

/* =========================================================
   TZ: TB-SORT VERFÃœGBARKEIT
   - TB (grÃ¶ÃŸte TonerkapazitÃ¤t schwarz) ist NUR aktivierbar, wenn ausschlieÃŸlich LA gewÃ¤hlt ist
   - beim Start (Seitenaufruf) ist TB deaktiviert, sobald TI mit ausgewÃ¤hlt ist
   ========================================================= */
function _tzUpdateTBSortAvailability() {
    try {
        var la = !!(document.getElementById('mode_LA') && document.getElementById('mode_LA').checked);
        var ti = !!(document.getElementById('mode_TI') && document.getElementById('mode_TI').checked);

        var tb = document.getElementById('TB');
        if (!tb) return;

        // erlaubt NUR wenn LA an und TI aus (=> "nur LA")
        var allow = (la && !ti);

        if (!allow) {
            tb.checked = false;          // TB nie "mitziehen"
            tb.disabled = true;
            tb_sort_active = false;      // sicherheitshalber
        } else {
            tb.disabled = false;
        }

        // Label optisch mit deaktivieren
        var lbl = document.querySelector("label[for='TB']");
        if (lbl) {
            if (!allow) lbl.classList.add('tz-disabled');
            else lbl.classList.remove('tz-disabled');
        }
    } catch (e) { }
}

function _tzBindTBSortAvailability() {
    try {
        // initial
        _tzUpdateTBSortAvailability();

        // bei LA/TI Ã„nderung sofort aktualisieren
        var laEl = document.getElementById('mode_LA');
        var tiEl = document.getElementById('mode_TI');

        if (laEl && !laEl._tzTbBound) {
            laEl.addEventListener('change', _tzUpdateTBSortAvailability);
            laEl._tzTbBound = true;
        }
        if (tiEl && !tiEl._tzTbBound) {
            tiEl.addEventListener('change', _tzUpdateTBSortAvailability);
            tiEl._tzTbBound = true;
        }
    } catch (e) { }
}

$(document).ready(function () {
    init();
    try { _tzBindTBSortAvailability(); } catch (e) {}
});
/* =========================================================
   TB-BADGE PATCH (FINAL)
   ========================================================= */

// PrÃ¼fen, ob Laser (LA) aktiv ist
function _tzIsLaserSelected() {
    try {
        var el = document.getElementById('mode_LA');
        return !!(el && el.checked);
    } catch (e) {
        return false;
    }
}

// TB-Badge HTML bauen (unten links, ohne Layoutshift)
function _tzBuildTBBadge(tbValue) {
    if (!tbValue || tbValue <= 0) return '';

    var num = (typeof tbValue === 'number')
        ? tbValue
        : parseInt(String(tbValue).replace(/[^0-9]/g, ''), 10);

    if (!num || isNaN(num) || num <= 0) return '';

    return ''
        + '<div class="tz-tb-badge">'
        +   '<img src="../images/other/tbist.jpg" width="30" height="27" alt="TB">'
        +   '<span class="tz-tb-num"><strong>' + num.toLocaleString('de-DE') + '</strong></span>'
        + '</div>';
}



/* ===============================
   TZ Sortbox: Info-Icon bei TB
   =============================== */
(function () {
  function _tzEnsureTBInfoIcon() {
    try {
      var box = document.getElementById('dr_sort');
      if (!box) return false;

      var label = box.querySelector('label[for="TB"]');
      if (!label) return false;

      // schon vorhanden?
      if (label.querySelector('img.tz-tbinfo')) return true;

      var img = document.createElement('img');
      img.className = 'tz-tbinfo';
      img.src = '../images/other/infob.gif';
      img.alt = '';
      img.width = 18;
      img.height = 18;
      img.style.marginLeft = '6px';
      img.style.verticalAlign = 'middle';
      img.style.float = 'right';

      // Tooltip (nur Testtext wie gewÃ¼nscht)
      img.setAttribute('onmouseover', "return Tip('Sortierung nach gr&ouml;&szlig;ter Tonerkapazit&auml;t<br>NUR m&ouml;glich bei Auswahl |LASER|. <br><br>Bei Tinte fehlen hier zu oft Herstellerangaben,<br>da schwierig, tats&auml;chliche Seiten Reichweiten<br>anzugeben. Angaben bei Tinte meist Inhalt in ml.', TITLE, 'Info:');");
      img.setAttribute('onmouseout', 'UnTip();');

      label.appendChild(img);
      return true;
    } catch (e) {
      return false;
    }
  }

  function _tzInit() {
    // Sofort versuchen
    _tzEnsureTBInfoIcon();

    // Falls der Block per AJAX/DOM spÃ¤ter kommt: kurz nachfassen
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (_tzEnsureTBInfoIcon() || tries > 40) {
        clearInterval(timer);
      }
    }, 250);

    // MutationObserver als Backup
    try {
      var mo = new MutationObserver(function () {
        _tzEnsureTBInfoIcon();
      });
      mo.observe(document.documentElement || document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _tzInit);
  } else {
    _tzInit();
  }
})();

