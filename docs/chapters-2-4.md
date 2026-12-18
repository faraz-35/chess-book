# Chapters 2–4 · Lesson and variation guide

The course follows [the chapter text and answer key](https://studylib.net/doc/26976820/what-it-takes-to-become-a-chess-master)
on pages 28–83 and 192–199. The explanations are original. Lesson numbers
refer to the reader. Numbers in the move lists refer to the game where
available. Each variation starts from the position immediately after its
parent move and returns to the same board before continuing.

## Sources and reconstruction notes

The [seed games](../data/source/games.pgn) include scores from
[PGN Mentor](https://www.pgnmentor.com/files.html),
[ChessCache](https://www.chesscache.com/PGNFiles.html) and
[Caissabase](https://huggingface.co/datasets/mapama247/chess_games_caissabase).
The tests replay historical lessons against those scores until analysis begins.
The archive check and the legal move check serve different purposes. A legal
move alone cannot establish that a position occurred in a particular game.

- **2.1, González Vidal–Foisor.** The [round eight result](https://ajedreznd.com/2004/balaguerR8.htm)
  confirms the pairing. The diagram was unavailable. This is an illustrative
  reconstruction from the attacking and defensive lines. The placement of
  pieces outside those lines is uncertain.
- **2.2 and 2.9.** The Philidor ending is a supplementary study. The separate
  practice section includes later positions from Keres and Shirov and the
  previous Smyslov example from the Alekhine Memorial.
- **2.7, quiz 7.** The score continues after the rook enters c1. The lesson
  shows both the bishop fork in the notes and the king move played instead.
- **2.8, quiz 12.** The answer proposes the knight move. Use the variation
  menu to see the queen move Svidler actually played.
- **2.8, quiz 14.** The starting board is reconstructed. The continuation from
  move 18, including 25...Rf7, follows [Chess Informant 151, pp. 252–254](https://www.scribd.com/document/580680978/Chess-Informant-151).
  The available text does not establish every starting square.
- **2.8, quiz 15.** The score is from [Smyslov’s annotations translated by Douglas Griffin](https://dgriffinchess.wordpress.com/wp-content/uploads/2022/12/smyslov-spassky-leningrad-moscow-match-1959.pdf).
  This was the match game in Leningrad. The two players also met in Moscow that year.
- **3.5.** The recorded Taimanov game replaces the previous study. The extra
  Smyslov–Tal finish follows up the example from pages 56–57.
- **3.6.** The suggested improvements starting with Ng5 and Nf3 in quizzes
  16 and 17 are analysis. Anand played Qc1 and Piket played Bh6.
- **4.1 and 4.3.** The Vienna and Moscow lessons now use Kmoch–Grünfeld
  and Vorobyev–Belov from the actual starting positions.
- **4.2.** The recorded score puts the bishop on d7, blocking the queen trade.
  A labeled study puts it on b7 so the alternatives work. The game and study
  converge after ...Bc6.
- **4.4, quiz 23.** The score has the d-pawn recapture on c3. White has no
  b-pawn on b2 at this point. The reader uses the legal recapture.

## Index

### 2.1 — Habits · Finding Targets

**Look past the capture** · González Vidal vs Foisor · Balaguer 2004 · Reconstruction · 28–29

- Find g7
- Play 1.Bg5
- Find a target in return — 2...Qc3 Bf6 Qe3+
- Use the idle bishop — 2...Qc3 Rad1 Ba4 Bh6 g6 Qf4 f5
- Close the file — 4...h6 Bxh6
- Take normally — 5.exf5 Qxe5 Qh4 Qxf5
- Take en passant — 5.exf6 g6 Qh4 Rf7

**Two screens on the g-file** · Rodríguez vs Sorín · Matanzas 1993 · 30

- Play 22.e6
- Retreat the bishop — 22...Bh5 Qg5
- Castle into the attack — 23...O-O h5 Ne7 Bh6 g6 Qe5
- Bring the king closer — 23...Kf8 h5 Ne7 h6 g6 Bg5
- Defend with a rook — 23...Rg8 f4

**An empty target** · Kamsky vs Grischuk · 2010 · 31

- Take the obvious pawn — 26...Rxd3 Ne1
- Double immediately — 26...Rdf8 Rxf3 Rxf3
- Open the diagonal too soon — 26...Rdf8 Rxf3 gxf3
- Find h3
- Play 26...Bb7
- Grab a7 — 27.Nxa7 Ra8

### 2.2 — Targets and Initiative · Targets in Defense

**Two corner rooks** · Moiseenko vs Dvoirys · Fügen 2006 · 32–33

- Play 14.Qa3
- Castle — 14...O-O Bxe7
- Prepare the fork — 14...f6 Rab1 Nd7 Bg4
- Drive the bishop away — 14...f6 Rab1 Nd7 Bg4 f5 Nd6+ exd6 Bxd8
- Step away from the check — 14...f6 Rab1 Nd7 Bg4 f5 Nd6+ Kf8 Qb3
- Stay on the queenside — 15.Rab1 b5 Na5
- Find h8
- Capture with the queen — 15...Qxd5 Nb6
- Block with a pawn — 16...d4 exd4 Bg7 Nd6+ Qxd6 Qxc8+ Qd8 Bb5+ Nd7 Bxd7+
- Block with the other knight — 16...d4 exd4 Bg7 Nd6+ Qxd6 Qxc8+ Qd8 Bb5+ Nc6 Qxb7
- Recapture with the pawn — 17...exd6 Bxf6
- Grab the pawn immediately — 19.Qxb7 Qc6

**Attack to hold the draw** · Abreu vs Nataf · Havana 2001 · 33–35

- Cut off the king — 36...Re7 Kf2
- Rook first — 36...Rb4 f4 h5 Kf2 Kg6 Ke3 h4 Kd3 hxg3 hxg3 Rb3+ Kc4 Rxg3 b4
- Race with the king — 36...Rb4 f4 h5 Kf2 Kg6 Ke3 h4 Kd3 hxg3 hxg3 Kh5 Kc3 Rb8 b4 Kg4 Rd3
- Play 36...f4
- Try e3 — 42.Ke3 Rb3+
- Try g3 — 42.Kg3 Rg6+
- Take the target — 42...Kxf4 Rc4+

**Extra practice · Cut off the king** · Philidor position · Study · 35

- Compare Check from behind — 1...Rh1 Kd6 Rd1+ Ke5 Re1+
- Compare Stay on the sixth — 1...Rg6 Kd6

### 2.3 — Lazy Pieces · Moving the Furniture

**A bishop on two wings** · Goloshchapov vs Mishra · Dhaka 2002 · 35–36

- Play 17.Bc4
- Push the d-pawn — 17...d6 Bb3
- Defend with the queen — 18...Qc6 Bxg7 Bxg7 Rxg7

**Retreat to defend** · Abramovic vs Savon · Yerevan 1982 · 36–37

- Raid too soon — 17...Na4 Nxa4 Qxa4 Nb3 Qxa2 Rxd6
- Attack e6 instead — 17...Na4 Nxa4 Qxa4 Nb3 Qxa2 Qg4
- Play 17...Be7

**Clear a seat** · Ståhlberg vs Keres · 1936 · 37–39

- A rook on the seventh — 18...Rc2 g4
- Play 18...Nf6
- Save a2 — 20.a3 Bd5 Qa4 d6 Nc6 Qd7
- Try c4 — 20.a3 Bd5 Qa4 d6 Nc4 Bxf3 gxf3 Nd5
- Queen on d3 — 20.a3 Bd5 Qd3 d6 Nc4 Qc7
- Take the pawn — 21...Bxa2 Ra1
- Hunt with the queen — 21...Qb4 Nxd7 Nxd7 Qxh7#
- Retreat to f3 — 23.Ngf3 Qb4 b3 d6 Nc4 Ne4

### 2.4 — Work it or Trade it

**Trade to improve** · Karpov vs Macieja · 2003 · 39–40

- Play 33.Bxb6
- Push the e-pawn — 34...e5 Qd2
- Make a weakness — 36...f6 Qg3
- Use the bishop — 36...f6 Bd3

**Trade one attacker** · Glek vs Krivoshey · Bundesliga 2004 · 40–41

- Play 18.Ng4
- Block the diagonal — 18...Nd5 Bh6
- Cover e7 — 19...Re8 Qf4 Rf8 Re3

### 2.5 — Low-Calc Thinking

**Two winning moves** · Shirov vs Carlsen · 2007 · 41–42

- Check first — 33.Rd7+
- A central jump — 33.Nd5
- Attack with a knight — 33.Ng4
- Compare Queen first — 33.Qe4 b3 axb3
- Block the check — 33...Bg5 Qe7+ Rf7 Qxg5
- Walk away — 33...Bg5 Qe7+ Kh6 Ng4+
- Protect the bishop — 33...g5 Qe7+ Rf7 Nf5+
- Compare Pawn first — 33.g3 Bxg3 Rd7+ Rf7 Rxf7+ Kxf7 Qf3+ Qf6 Qxg3
- Retreat the bishop — 33...Bg5 Rd7+ Kh6 Qh1+
- Block instead — 33...Bg5 Rd7+ Rf7 Rxf7+ Kxf7 Qd5+
- Recapture immediately — 34.fxg3 Qxe3+
- The king runs — 34...Kh6 Qh1+ Kg5 Rd5+ Kf4 Qh3

**Picture the attack** · Karjakin vs Onischuk · 2010 · 42–43

- Take the queen — 26.Qxc2 Rxc2 Nd6
- Offer a different exchange — 26.Rd1 Qxd3 Rxd3
- Play 26.Ne7+
- Test the dangerous reply — 27...Qxb2 Rae1 Rc1 Nf5 g6 Nd6

**Remove two rooks** · Lautier vs Cvitan · 2001 · 44

- Find f7
- Play 35.Rdc7
- Play 48.g3
- Take on f2 — 50...Bxf2 Rf1
- Play 55.f3

**The king arrives** · Lautier vs Cvitan · Later · 44–45

- Play 58.Rc8+
- A shorter push — 59...f6
- Find g6

### 2.6 — Must-Calc

**Calculate the queen offer** · Kholmov vs Suetin · Leningrad 1963 · 45–46

- Play 19.Qe3
- Retreat to g6 — 19...Qxe3 fxe3 Ng6 Nb3
- Trade the bishops — 19...Qxe3 fxe3 Ng6 Nb3 Ba6 Bxa6 Rxa6 Rd7
- Retreat to e6 — 19...Qxe3 fxe3 Ne6 Nf3 Ba6 Bxa6 Rxa6 Nxe5 Nc5 Rd7
- Decline with the knight — 19...Ne6 Bxe6 Qxe3 Bxf7+
- Go pawn hunting — 22.Qb6 Qg5 Qxc6 Nf4 g3 Qg4
- The other rook — 22.Qb6 Qg5 Qxc6 Nf4 g3 Rac8
- Play 22.Rd2

**Keep control** · Kholmov vs Suetin · Move 29 · 46–47

- Allow a queen exchange — 29.Rxd8+ Rxd8 h3 Qc7 Qc5
- Allow a rook invasion — 29.Rxd8+ Rxd8 h3 h6 Rxa5 Rd2
- Play 29.Rbd5

**The last minute** · Kholmov vs Suetin · 1963 · 47

- Find c2
- Compare Keep control — 40.Qd3 Qe6 Qd1 Qf7 Qd6
- Compare Trade queens — 40.Qxf7 Rxf7 Rd5 Ra7 f4 exf4 Rxh5+ Kg6 g4 Rd7 Rd5 Rxd5 exd5
- Try the a-pawn — 41.Ra8 Rd7 Rxa5 Rd2

### 2.7 — Quiz · 7–10

**7 · Which pawn first?** · Vallejo Pons vs Shirov · Ayamonte 2002 · 48

- Find f2
- Play 27...Bb8
- Take with the pawn — 31.fxe3 Bxe3+ Rxe3 Rc1+
- Settle for a pawn — 33...Rc3
- Play 33...Rc1
- Accept the rook — 34.Rxc1 Bxe3+

**8 · More than equality?** · Chandler vs McNab · Britain 1988 · 48

- Find b7
- Play 14.Ra3
- Exchange on c4 — 14...Bxc4 Qxc4
- Counterattack the bishop — 14...Qb4 Bxe6 fxe6
- Guard it with the queen — 16...Qc6 Nd5
- Exchange queens — 19...Qxd5 Nxd5 Bd8 Ba7

**9 · Four targets** · Volkov vs Vaganian · Moscow 2005 · 48

- Aim for h7 — 20.Bb1
- Play 20.h3
- Guard with the queen — 25...Qg7 Qf3

**10 · Can the queen take?** · Leko vs Rodríguez · 1997 · 49

- Take too soon — 28.Qxh7 Qc3
- Find c3
- Play 28.c4

### 2.8 — Quiz · 11–15

**11 · A better diagonal** · Morozevich vs Petrushin · Krasnodar 1997 · 49

- Find e6
- Play 31.Bd3
- Defend directly — 31...Re8 Bb5
- Play 35.Bg4
- Meet the queen with the queen — 36...Qc7 Rc1

**12 · Is the knight really good?** · Short vs Svidler · Moscow 2002 · 49

- The game — 32...Qb2 Bxf5 Qc3
- Clear the file from the edge — 32...Na3
- Play 32...Nd6

**13 · When to calculate** · Mikhalchishin vs Jelen · Slovenia 2002 · 50

- Find e5
- Play 21.Bd3
- Play 24.Nb1
- Take the bishop — 27...exd3 Ng6+ hxg6 hxg6+ Kg7 Qh7+ Kf8 gxf7

**14 · A choice of wings** · Tukmakov vs Lazarev · Neuchâtel 2002 · Reconstruction · 50

- A knight route — 18.Qb2
- Play 18.Be2
- Play 26.Bxb7

**15 · Both habits at once** · Smyslov vs Spassky · Leningrad 1959 · 50

- Play 16.Qe1
- Bring the rook to c8 — 16...Rac8 Qf2
- Accept the offer — 18...exf5 Bf4

### 2.9 — Extra practice · Targets and endings

**Two wings at once** · Morphy · Paris 1858

- Find b7
- Play 7.Qb3

**Count partnerships** · Ståhlberg vs Keres · Later

- Find e4
- Play 33...Qxf2+

**A rook with time to spare** · Smyslov vs Spassky · 1959

- Find b7
- Play 32.Rb1
- Find e4

**Three pawns in a line** · Vallejo vs Shirov · 2002

- Find f4
- Play 43...e3

### 3.1 — Little Tactics · Separate Boxes

**Where is the knight going?** · McShane vs Carlsen · London 2010 · 51–52

- Play 18.Nc6
- Take twice — 18...bxc6 bxc6 Qxc6 Nf6+
- Avoid the trap — 18...bxc6 bxc6 Qc7 cxd7 Bxd7 c5 dxc5 Rb7 Qxb7 Nf6+
- The immediate threat — 18...bxc6 bxc6
- Find d5

**Step into the pin** · McShane vs Carlsen · Move 21 · 52–53

- Play 22.Na6
- Grab the rook — 23.Bxa8

**Before you take back** · Hertneck vs Vaganian · 1992 · 53–54

- Retreat to e6 — 15...Ne6 Nde2
- Trade queens — 16...dxe4 Nc6 Qxd1 Rfxd1
- Trade the bishop — 16...dxe4 Nc6 Bxc6 Rxc6
- Save the queen — 16...dxe4 Nc6 Qe8 Qd6
- Recapture with a pawn — 17.exd4 dxe4
- Compare Insert a threat — 17.Nd6 Qxd6 Qxd4 Rad8 Rfd1 f5 Qb2 Rf7 Rd4 Qe5 Rcd1 Kh8 Bf3 g5 Qd2
- Counter with the bishop — 17...Ba6 Qxd4 Bxf1 Bxd5 Qxd6 Bxf7+
- Save the bishop — 17...Ba6 Qxd4 Bxf1 Bxd5 Bh3 Bxa8 Qxa8 e4
- Compare Take back — 17.Qxd4 dxe4

### 3.2 — Petite Combinaison

**A sacrifice for a square** · Grischuk vs Giri · Monaco 2011 · 54–56

- Take en passant — 18.dxc6 bxc6
- Play 18.Ne6
- Improve the bishop — 21.Bf3
- Look at the knight — 21.Na4

**The queen goes closer** · Smyslov vs Tal · 1964 · 56–57

- Recapture at once — 21...Nxf5 Re1
- Grab the pawn — 22.fxg6 Bxg2 Kxg2 Qb7+
- Win a knight? — 22...Bxg2 fxe5 Ba8
- Take the bishop — 22...Bxg2 Qxg2
- Play 24...Qe2
- Keep queens on — 26.Qe1 Rg2+ Kf1 Rxh2

### 3.3 — One Move Further · Baby Steps

**What if they refuse?** · Hellers vs Petursson · Malmö 1993 · 57–58

- Play 19.c5
- Take with the queen — 19...Qxc5 Nxe6
- Take with the knight — 19...Nxc5 Rac1 b6 Nb3
- The exchange idea — 19...Nxc5 Rac1
- Play 20.Rab1
- Still poisoned — 20...Qxc5 Nxe6
- After the regrouping · h4 — 20...Ng6 Rb6 Ne7 Rfb1 Rb8 Qf3 h4 Rxb7
- After the regrouping · Nc6 — 20...Ng6 Rb6 Ne7 Rfb1 Rb8 Qf3 Nc6 Nxc6
- After the regrouping · Nd5 — 20...Ng6 Rb6 Ne7 Rfb1 Rb8 Qf3 Nd5 Nxf5

**The bishop comes back** · Botvinnik vs Szilágyi · Amsterdam 1966 · 59–60

- Develop the rook — 18.Rd1 Nxc4 Bxc4
- Interpose the knight — 18...Nf6 Ne3
- Compare Block with a pawn — 18...f6 Be3 Nxc4 Bxc4+ Kh8 a5 Bc7 Rfd1 Nf8 Qa2 Rxd1+ Rxd1 Rd8 Rxd8 Bxd8
- Compare Take the bishop — 18...Qxg5 Nxd6 Rb8 Bc4 Rf8
- Retreat to c7 — 19...Rc7 a5
- Press the b-pawn — 20.Bc4 Rf8 Bd5
- Add a rook — 20...Rf8 Rfd1

**Put the queen in front** · Botvinnik vs Szilágyi · Move 26 · 60–61

- The obvious route — 27.Qd2 Qd7
- Use the other diagonal — 27.Qe2 Ne6 Qg4 Nc7 Qc8
- Find g8
- Play 28.Qe2

### 3.4 — The Tactical Habit · Happy Accident

**Who guards the pawn?** · Bareev vs Yudasin · Groningen 1993 · 61–63

- Chase the queen first — 11.Ne1 Qc8 Bxb7 Qxb7 e4 Bb4 Nb5 a6 Nd6 Qc6 Rd1 Ne8
- Discourage the push — 11...d6
- Compare Save the bishop — 11...Be7 e5 Nh5 Be3 f5 Ne1 Qc8 f4 Bxg2 Qxg2 Na6 Qe2 g6 Rd1 Rd8 Nf3 Nc7 Rd3 Ne8 Rfd1 d6 b3 dxe5 Rxd8 Bxd8 Nxe5 Bf6 Qf3 Rb8 Nb5
- Take the c-pawn — 13...Qxc4 Nd2 Qc7 Bxb7
- Create two threats — 13...Qxc4 Ng5
- Try the pawn again — 16...Qxc4 Qxa8
- Why wait with b3? — 21...Qxc4 Rxd7
- Compare Take the pawn — 11...Nxe4 Ne5 Qc8 Bxe4 d6 Bxb7 Qxb7

**A race for two squares** · Averbakh vs Neikirch · Portorož 1958 · 63–65

- Jump too soon — 18.Nd5 Nexd5 exd5 Qxd5
- Find f7
- Retreat to f6 — 19...Nf6 Ng4 Bxg4 hxg4
- Capture with the knight — 19...Nf6 Ng4 Nxg4 hxg4
- Play 22.Bg5
- Challenge the bishop — 22...f6 Nxf6+ gxf6 Bxf6

**Draw the defenders across** · Averbakh vs Neikirch · Move 25 · 65–66

- Play 30.g4

### 3.5 — Tactical Technique

**Make the passer stick** · Taimanov vs Spassov · Slanchev Breag 1974 · 66–67

- Play 23.a6
- Accept the offer — 23...bxa6 Nc6
- The better defense — 24...bxa6 bxa6 Rdc8
- Take on b7 — 26.axb7 Rb8
- Play 26.b6
- Capture the a-pawn — 26...bxa6 b7 Rb8 Bxa6
- A last trap — 28...Be8 Rxd5 Bc6
- Drive the knight back — 28...Be8 f3 Nf6 Bd6
- Use the pin — 28...Be8 f3 Nc5 Bxc5 bxc5 Rxd5 Bc6 Rxc5 Bxb7 Rb5

**What Tal did with the edge** · Extra · Smyslov vs Tal · From pages 56–57 · 67

- Play 70...Bxc6

### 3.6 — Quiz · 16–19

**16 · The blocked file** · Anand vs Topalov · Monte Carlo 2000 · 68

- The game — 14.Qc1
- Find b5
- Play 14.Ng5
- The point of the threat — 14...f6 Nxd4 cxd4 b5

**17 · A color worth owning** · Piket vs Timman · 1996 · 68

- Find e6
- Play 12.Bh3
- Decline the trade — 12...Bf7 Qg4
- Take the knight — 15...Nxc4 exf6
- Try to keep the pawn — 15...Nxe5 Nxe5 Qxe5 Bf4
- Recapture with a pawn — 15...Nxe5 Nxe5 fxe5 Qe6

**18 · Same fork, different diagonal** · Botvinnik vs Tal · Moscow 1961 · 68

- Find c4
- Play 14.Ne6

**19 · The threat that comes back** · Vaganian vs Hübner · Thessaloniki 1984 · 69

- Find h7
- Play 13.Ng5

### 4.1 — More · Prolong!

**Give White a decision** · Kmoch vs Grünfeld · Vienna 1922 · 70–71

- Follow the rules — 10...Re8 c3 Bd6 d4
- Improve the bishop — 10...Be6
- Play 10...f5
- Create a hook — 13.h3

**Leave the rook alone** · Kmoch vs Grünfeld · Vienna 1922 · 71

- Block the break — 16.g4 Qh4
- Take at once — 18.Kxf2 Qxh2+ Ke3 Qxg3+ Qf3 Bxg4 Qxg3 Bxg3
- Block with the bishop — 18.Kxf2 Qxh2+ Ke3 Qxg3+ Bf3 Bg4
- Compare Take the rook — 19.Kxf2 Qxh2+ Kf1 Bxg4 Qxg4 Rxe8
- Compare Save the bishop — 19.Bh5 Bd7 Re5

**A queen or a fortress?** · Salov vs Anand · Wijk aan Zee 1998 · 72

- Compare Check first — 43...Qh2+ Kf3 Rc8
- Compare Offer the rook — 43...Rc1 Qxc1 Bxc1 Nxc1 Qh2+ Ke1 Qg1+ Kd2
- Take with the knight — 44.Nxc1 Qxd1
- Run with the queen — 44.Qd7 Qh2+ Kf3 Qh1+

**The same square, later** · Salov vs Anand · Move 45 · 72–73

- Walk into mate — 45.Qd3 Qh1+ Kg4 Qh5#
- Bring the rook across — 45.Qd3 Qh1+ Kf2 Rh8
- Give the rook a job — 45.Re7
- Find c1
- Play 45...Bc1
- Escape toward the center — 47.Ke2 Rxc1 Qb3 Qg2+ Kd3 Rc6
- Try to cover h1 — 49.Qe4 Qh2+ Kf3 Rf1+
- Check first — 49.Qc3+ Kh7 Ke2 Qg2+ Kd3 Rd1+

### 4.2 — Good, Better, Best

**The check can wait** · Sasikiran vs Kasimdzhanov · Hyderabad 2002 · 74–75

- Save the queen — 31...Qd8 Rc8
- Delay the check — 31...Qb8 Nd7 Nh3+ gxh3 Rxf1+ Qxf1 Rxf1+
- Find h3
- Compare Add an attacker — 31...Bg5 Qd2
- Compare Check immediately — 31...Nh3+ gxh3 Rxf1+ Qxf1 Rxf1+ Kxf1 Qd8 Rc8

**A second checking square** · Sasikiran vs Kasimdzhanov · Move 32 · 75–76

- Compare Decline the queen — 32.Qd2 Qe7 Rfe1 Qf6 Rc8 Ne2+ Qxe2 Bxe3+ Qxe3 Qf1+ Rxf1 Rxf1#
- Settle for the ending — 32...Qxb6 Bxb6 Nh3+ gxh3 Bxd2 Rxf7 Rxf7 Rc2
- The king moves — 36.Kh1 Bxb6
- Compare Accept the queen — 32.Rxc7 Ne2+ Qxe2 Bxe3+ Qxe3 Rxf1#
- The original knight check — 32...Nh3+ gxh3 Bxe3+ Kg2 Rxf1
- Decline the bishop — 34.Kh1 Rxf1+

**A harder ending to defend** · Study · Three choices for Black · 76

- End the pressure — 16...Qxd2+ Rxd2 Rfd8 Be3 Nf4
- Leave White the bad bishop — 16...Bg5 Bxg5 Qxg5
- Trade queens first — 16...Bg5 Qxd8 Rfxd8 Bxg5 Nxg5
- Allow the queen entry — 16...Qe7 Bxf8 Qxf8 Qd7
- Play 16...Bc6

**The cost of taking** · Björnsson vs Tal · Reykjavík 1964 · 76–77

- Occupy d6 — 17.Qd6 Qxd6 Rxd6 Rfc8
- Compare Take the rook — 17.Bxf8 Qxf8 Bd3 Bg5 Qf2 Qh6 Nf1 Rd8 g3 Nd4 h4 f5
- Offer queens later — 18.Qd6 Qxd6 Rxd6 Nd4
- Try the other retreat — 20.Ne2 Be3 Qg3 Nf4 Nc3 Nh5 Qg4 Bd4
- Compare Trade queens — 17.Qxd8 Rfxd8 Rxd8+ Rxd8 Be2 Nf4
- Advance the pawn — 19...f5

### 4.3 — Move Loyalty · My Turn

**Which knight can help?** · Vorobyev vs Belov · Moscow 1998 · 77–78

- Take on d5 — 16.Nxd5 Bxd2 Nxc7+
- Recapture with a pawn — 16.Nxd5 exd5 Qxb4
- The refutation — 16.Nxd5 Nxd5
- Retreat — 17.Nc3 Qxd4
- Block with a pawn — 17.c3 axb5 cxb4 Qxd4
- Play 17.Nb3
- The queen retreats — 17...Qf8 c3
- Take a rook instead — 18...Bxe1 Nd6+
- Find d6

**A bishop on offer** · Browne vs Bisguier · Chicago 1974 · 78

- Compare Guard the pawn — 14...Rg8 Re5 Qd7 Rae1 Be6 Ng5 O-O-O Nxf7 Bxf7 Rxe7
- Compare Take the offer — 14...gxh6 Re5 Qd7 Rae1 Be6 d5

**Would you still lift the rook?** · Karjakin vs Gelfand · World Cup 2009 · 79

- The expected knight move — 11.Nd2 Ra6 Nf3 Rg6
- Protect the bishop — 11...Be6
- Another defense — 11...Bf6
- Compare Attack the king — 12.Qh5 Nb4 Na3 Rg6
- Improve on the game — 12...Bb4 Bd2 Nf4 Qf3 Rf6
- Compare Win the bishop — 12.Bxd5 Qxd5 Rxe7 Rg6 g4 Qh5
- Block with one step — 14.g3 Bxh3
- The line Gelfand liked — 14.g4 f5

**Your turn to press** · Adams vs Zhukova · Gibraltar 2010 · 79–80

- Another waiting square — 43...Ra1
- One file closer — 43...Rc1
- Play 43...Rb1

### 4.4 — Quiz · 20–25

**20 · Leave the repetition** · Carlsen vs Nepomniachtchi · Wijk aan Zee 2011 · 81

- Find b7
- Play 33...Qc8
- Take the bait — 35...Qxb2 Be5
- Rook first — 35...Rd8 Bg5

**21 · The pawn can wait** · Smyslov vs O’Kelly · Groningen 1946 · 81

- Compare Trade the active rook — 28.Rf1 Rxf1+ Kxf1 Kf8 Kf2 a5 Ra7 Rb6 Bg2 Ba6 b3 a4 bxa4 Bc4 a5 Rb5 Rc7 Bxa2 a6 Ra5 a7
- Retreat to d8 — 28...Rd8 Rff7
- Retreat to e8 — 28...Re8 Rff7
- Try the fifth rank — 31...Rb5 Ra8 Rc5 Bxe6
- Win the pawn now — 32.Ra8 Rc6 Bxe6 Rxe6 Rxc8+
- Compare Take the pawn — 28.Rxc8 Rbxc8 Bxe6+ Kh8 Bxc8 Rxc8

**22 · What if she refuses?** · Mádl vs Chiburdanidze · Batumi 2000 · 82

- Find f1
- Play 23...Qf3
- Take the queen — 24.Rxf3 Rd1#
- Cover the back rank — 24.Re1 Rd1+

**23 · Improve the move order** · Lputian vs Ivanchuk · Montecatini Terme 2000 · 82

- Bishop first — 15...Bxd4 Bxd4 Qxd4 Nec2 Qd3 Qe7
- Knight first — 15...Nf5 Nec2 Nxd4 Nxd4 Bxd4 Bxd4 Qxd4 Nc2 Qd3 Ne3
- The pawn break alone — 15...c5 dxc5 Nxc3 dxc3
- Play 15...e3
- The better defense — 16.Nf3 c5 dxc5 Nxc3 dxc3 Ng4
- Defend the second rank — 19.Rf2 Qxc3

**24 · Two pawns down** · Ivanchuk vs Blatný · Sharjah 1985 · 83

- Find g2
- Play 29...h4
- Trade the rooks — 30.Rxg6 Qxg6 Bg3 hxg3 Qxg3 Qxg3 fxg3 Kg6
- Take the nearest pawn — 32...Qxg4
- A tougher defense — 35.Kh4 Qxg2 Qc8 f6 Qf5+ g6

**25 · Give the bishop a future** · Gurgenidze vs Tal · Gori 1968 · 83

- Play 14...f5
- Save the bishop — 19.Ba3 f3 g3 Bd4
- Take the queen — 19...Bd4+ Bxd4 Rxb5
