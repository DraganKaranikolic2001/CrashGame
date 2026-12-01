*Crash Igra*

0. Uvod : 

Crash igra po uzoru na Aviator. Server je jedini autoritet: racuna crash tacku , multiplikator i balanse , dok klijent salje samo namere i prikazuje na ekranu sta dobije.
    
Komunikacija izmedju servera i klijenta odvija se  preko jedne WebSocket konekcije.
Sve poruke su JSON objekti oblika {'type', 'payload' }, gde je 'type' string koji oznacava tip poruke , a 'payload' objekat sa podacima za taj tip. Poruka bez payload-a nose prazan objekat 

Identifikator igraca je 'playerId', vezan za konekciju a ne za  korisnika . Zato su svaki novi tab ili reconnect novi igraci: ulog se ne prenosi i ulog iz prekinute runde propada. Server pokrece beskonacnu petlju igre koja prolazi kroz 3 faze : BETTING -> FLYING -> CRASHED 

1. Faze runde:

BETTING (6s) - FLYING () - CRASHED (3s)
BETTING - igrac postavlja ulog na pocetku svake runde , prikazuje se odbrojavanje tj. vreme koliko igrac ima da stavi ulog pre "poletanja".
FLYING - multiplikator raste po formuli m(t) = e^(k·t) , k=0.06 (t u sekundama) , Igrac moze jednom da uradi cashout, dobitak se racuna po formuli dobitak = ulog * multiplikator
CRASHED - prikazuje se crash tacka , rezultati i istorija ; zatim nova runda 

    1.1 BETTING :
    
    Ulaz: kraj CRASHED faze ili pokretanje servera 
    Izlaz: FLYING [ crashPoint > 1.0 ] ili CRASHED [crashPoint == 1.0 ], po isteku tajmera 
    Server Entry: 
        generisanje "roundId" , serverSeed i njegov SHA-256 hash,
        unapred racuna "crashPoint" (cuva ga u memoriji servera) , 
        salje klijentima "round_betting" sa hashom seeda i "bettingEnd"
        sto oznacava kada se zavrsava BETTING faza.
    Server Exit: 
        zaustavlja prijem novih betova i otkazivanje vec postavljenih betova

    1.2 FLYING : 
    Ulaz : kraj BETTING faze ukoliko je uslov [crashPoint > 1.0 ] ispunjen
    Izlaz: CRASHED [now >= crashAt] ili CRASHED [FORCED_CRASH, debug]
    Multiplikator raste po formuli m(t) = e^(k·t) , k=0.06 (t u sekundama od 'startedAt'), trajanje faze se racuna t = ln(crashPoint) / k . Cashout je jedino validan u ovoj fazi. 

    Server Entry:
        belezi startedAt, salje klijentima "round_start" i prebacuje igrace sa ulogom u IN_FLIGHT, racuna 'crashAt = startedAt + ln(crashPoint) / k , pokrece interni tick(interval) na 100ms. 
    Tick: 
        izvrsava auto-cashout za aktivne uloge koji su dostigli zadati multiplikator i salje 'tick' poruke sa trenutnim multiplikatorom i serverskim vremenom.
    Server Exit:
        otkazuje interval
    
    1.3 CRASHED :
    Ulaz: FLYING [now >= crashAt] ili FLYING [FORCED_CRASH] ili BETTING[ crashPoint == 1.0 ]
    Izlaz: BETTING, po isteku tajmera od 3s

    Server Entry: 
        obracuvana sve igrace koji nisu naplatili, bez isplate, upisuje 'crashPoint' u istoriju poslednjih 20 i emituje klijentima 'round_crash' sa 'roundId' , 'crashPoint' , 'serverSeed' i 'crashedEnd' 
    Server Exit: 
        otkazuje tajmer , brise podatke runde  

    
2.1 Tabela poruka Server -> Klijent 

    ['init'] -> salje se pri ostvaranju konekcije -> {"type": 'init' , payload{
        "playerId" : string, 
        "nickname" : string,
        "balance" : number,
        "history" : number[],
        "serverNow": number,
        "round" : object  // stanje runde u trenutku povezivanja
    }}
    ['round_betting'] -> salje se kada je pocetak runde , tacnije BETTING faza -> {'type':'round_betting', payload {
        "roundId" : number,
        "hash" : string,
        "bettingEnd" : number,
        "serverNow": number
    }}
    ['round_start'] -> salje se kada je pocetak leta -> {"type":'round_start', payload {
        "roundId" : number,
        "startedAt" : number,
        "serverNow": number
    }}
    ['tick'] -> salje se na svakih 100ms u FLYING -> {"type" : 'tick' , payload{
        "roundId": number,
        "multiplier": number,
        "serverNow" : number
       //elapsedMS = serverNow - startedAt
    }}
    ['round_crash'] -> salje se kada krene CRASHED faza -> {"type" : 'round_crash',payload{
        "roundId" : number ,
        "crashPoint" : number,
        "serverSeed" : string,
        "serverNow" : number,
        "history" : number[],
        "crashedEnd" : number 
    }}
    ['bet_accepted'] -> salje se kada se prihvati opklada igraca -> {"type":'bet_accepted, payload{
        "amount" : number,
        "balance" : number,
        "serverNow": number
    }}
    ['bet_declined'] -> salje se kada se ne prihvati opklada -> {"type":'bet_declined', payload{
        "reason" : string,
        "serverNow" : number
    }}
    ['cashout_accepted'] -> salje se kada se prihvati cashout -> {"type":'cashout-accepted',
    payload{
        "amount": number,
        "balanced": number,
        "serverNow": number
    }}
    ['cashout-rejected'] -> salje se kada se ne prihvati cashout ->{"type" : 'cashout-rejected', payload{
        "reason": string,
        "serverNow" : number
    }}
    ['error'] -> salje se kada dodje do greske -> {"type":'error', payload{
        "code": string,
        "message": string,
        "serverNow" : number
    }}

2.2 Tabela poruka Klijent -> Server  

    ['bet'] -> salje igrac da postavi ulog -> {"type": "bet", "payload": {
    "amount": number,
    "autoCashoutAt": number | null
    }}
    ['cashout'] -> salje igrac da naplati -> {"type": "cashout", "payload": {}}

    ['ping'] -> salje klijent na 15 s -> {"type": "ping", "payload": {}}


3. Stanja igraca

    3.1 IDLE :

    Ulaz: konekcija, ili nova runda iz CASHED_OUT ili LOST
    Izlaz: BET_PLACED kad server prihvati 'bet'
    Dozvoljene poruke: 'bet'
    Server Entry:
        brise 'amount' i 'autoCashoutAt' iz prethodne runde
    Server Exit:
        nema

    3.2 BET_PLACED :

    Ulaz: server prihvatio 'bet'
    Izlaz: IN_FLIGHT kad runda udje u FLYING, ili LOST ako runda ode
           pravo u CRASHED [crashPoint == 1.00]
    Dozvoljene poruke: nema
    Server Entry:
        smanjuje balans za iznos uloga, pamti 'amount' i 'autoCashoutAt',
        salje 'bet_accepted'
    Server Exit:
        nema

    3.3 IN_FLIGHT :

    Ulaz: runda usla u FLYING
    Izlaz: CASHED_OUT na 'cashout' ili na dostignut auto-cashout,
           LOST kad runda udje u CRASHED
    Dozvoljene poruke: 'cashout'
    Server Entry:
        nema
    Server Exit:
        nema

    3.4 CASHED_OUT :

    Ulaz: rucni 'cashout' ili dostignut auto-cashout u tick-u
    Izlaz: IDLE pri ulasku u sledecu BETTING fazu
    Dozvoljene poruke: nema
    Server Entry:
        uvecava balans za amount * multiplier, salje 'cashout_accepted'
    Server Exit:
        nema

    3.5 LOST :

    Ulaz: runda usla u CRASHED dok je igrac bio u IN_FLIGHT ili BET_PLACED
    Izlaz: IDLE pri ulasku u sledecu BETTING fazu
    Dozvoljene poruke: nema
    Server Entry:
        nema, balans je vec smanjen pri prelasku u BET_PLACED
    Server Exit:
        nema

    3.6 Diskonekcija :

    Posto je 'playerId' vezan za konekciju, pri prekidu veze zapis igraca
    se brise bez obzira na stanje. Ulog iz runde u toku propada.


