#!/bin/sh
# Builds the sample, the booklets of the six blocks and the booklet of the playground, from their sources.
# The comments below name a unit and a problem set by its number in the syllabus. blueprint/places.json has the address of each.
#   sh books/tools/build.sh
# Needs: Node, Python 3, a JDK (for the Java run), Typst 0.15, curl and sha256sum.
set -e
cd "$(dirname "$0")/.."

node tools/check.js                     # the blueprint against the syllabus map and the rules of a flat
python3 code/make_sample_data.py        # runs the printed Python and Java
python3 code/make_a1_0101_data.py       # flat A1.1.1: runs the cards of the game on the court, and keeps the states that the pages print
python3 code/make_a1_0102_data.py       # flat A1.1.2: one champion and forty children: flags, a tower, walls, score cards, a screen and a flood map, each job played by pegs.py
python3 code/make_a1_0103_data.py       # flat A1.1.3: four champions and eighty children on a clock, two games with one new part, and a model that does not fit on every card, from teams.py
python3 code/make_a1_0104_data.py       # flat A1.1.4: the rounds of "Fetch it!" played by pouch.py, the two laptops and the chip with its three levels of cache
python3 code/make_a1_0105_data.py       # flat A1.1.5: a team's score worked out by five cards, and the same cards in other orders, in the wrong pails and with other rules for PC, run on court_cpu.py
python3 code/make_a1_0106_data.py       # flat A1.1.6: the rounds of the water relay, and four instructions in a core, played by relay.py
python3 code/make_a1_0107_data.py       # flat A1.1.7: the ring and the row of players, two jobs on two devices, the price list, a card that wears out, each checked against film_store.py
python3 code/make_a1_0108_data.py       # flat A1.1.8: the rows of caps and their calls in runs, the ropes in averages and steps, and the numbers of the questions, from shout.py
python3 code/make_a1_0109_data.py       # flat A1.1.9: who looks after each layer when a court or a computer is rented, and the week of a page with one busy hour, from rent.py
python3 code/make_a1_01_party_data.py   # the problem set of A1.1: the frames, the line from the tent, the discs and the three steps in the laptop, each checked against live_show.py
python3 code/make_a1_0201_data.py       # flat A1.2.1: rows of hands up and down, seen from both sides, counted, cut in fours and written as signs, from hands.py
python3 code/make_a1_0202_data.py       # flat A1.2.2: one row of hands at four desks, the mats, the cheer and its samples, and the sizes of texts, pictures, sounds and videos, from desks.py
python3 code/make_a1_0203_data.py       # flat A1.2.3: the seven gates on the court and in the circuits of the questions, each worked out by logic_model.py
python3 code/make_a1_0204_data.py       # flat A1.2.4: the house rule of captain's ball as a table, a list of lines and a map, four helpers' groups, a circuit for a foul and the map of a car's screen, from logic_model.py
python3 code/make_a1_0205_data.py       # flat A1.2.5: a start signal passed on by a chain of players, its faults, two plans for a wide AND, a motor, a cooker and a shredder, from logic_model.py
python3 code/make_a1_02_party_data.py   # the problem set of A1.2: the bars of each digit, the byte of the example, the teams that switch on one bar, the photo and the message, and the last bytes on the cable, from seven_bars.py
python3 code/make_a1_0301_data.py       # flat A1.3.1: the lessons with and without a desk, the desk's list beside the cupboard, and three ways to share, from ask_desk.py
python3 code/make_a1_0302_data.py       # flat A1.3.2: a page of the log of the game masters' desk, one mat fewer, a line struck off a list, rights and a battery page, from desk_log.py
python3 code/make_a1_0303_data.py       # flat A1.3.3: the minutes of one game master among five teams, in the order of the line, in turns, by numbers and with two lines, a drone, and the core of an e-reader, from briefings.py
python3 code/make_a1_0304_data.py       # checks the numbers of flat A1.3.4 against its model
python3 code/make_a1_0305_data.py       # flat A1.3.5: two teams with tape and scissors in all four orders, three teams, four banners in two plans and the list of a phone, from banner_table.py
python3 code/make_a1_0306_data.py       # flat A1.3.6: every walk of the game for the eleven questions and the curve of the dry cabinet, played by blind_walk.py
python3 code/make_a1_0307_data.py       # flat A1.3.7: a beam that counts at the gate, one week in front of an alarm, and a garden with one probe for two beds, from helper_machines.py
python3 code/make_a1_03_party_data.py   # the problem set of A1.3: one core and three processes, two races between the looks at two buttons and one hour of a cool box, from last_hour.py
python3 code/make_a1_0401_data.py       # flat A1.4.1: a page of five lines played in four ways, the strips and tables for the eleven questions, from rule_book.py
python3 code/make_a1_04_party_data.py   # the problem set of A1.4, for the whole block: nine bytes of an old cartridge, the handheld and the phone, and the room of the game on both screens, from old_game.py
python3 code/make_a2_0101_data.py       # flat A2.1.1: four notes, a wish in five parts, four people at a server and four evenings, from four_ways.py
python3 code/make_a2_0102_data.py       # flat A2.1.2: the time of an answer from a cupboard, from Singapore and from 16,000 km away, 1,000 clubs, and photos of the rails, from round_trip.py
python3 code/make_a2_0103_data.py       # flat A2.1.3: two notes of the club and the helpers who carry them, a new block helper, a hub, four rules, and the maps of a home and a theatre, from six_helpers.py
python3 code/make_a2_0104_data.py       # flat A2.1.4: a note on five cards by two rules, a lost tick, two lists, a greeting, a song, an address for seven days and 50 segments, from cards.py
python3 code/make_a2_0105_data.py       # flat A2.1.5: the way of a clue, its wrappers in bytes, one key pressed and the reading of a noise meter, from labels.py
python3 code/make_a2_01_party_data.py   # the problem set of A2.1: two rules for one channel, a lamp and a page that differ, a button that stays down and two totals of bytes, from night_walk.py
python3 code/make_a2_0201_data.py       # flat A2.2.1: three plans for eight blocks, three drawings of six stops, nine lamps and a ring, from three_plans.py
python3 code/make_a2_0202_data.py       # flat A2.2.2: a week of notes with a slip, five names and a cache, a mail at night, two lists of tags, one recipe saved twice and five reports, from servers.py
python3 code/make_a2_0203_data.py       # flat A2.2.3: 32 sheets by one writer and by everybody, a slip of the pen, strips, and an update for 200 computers, from hand_it_on.py
python3 code/make_a2_0204_data.py       # flat A2.2.4: parts of a nest and of a network, from first_bits.py
python3 code/make_a2_02_party_data.py   # the problem set of A2.2: the cables of a port at night, a new map for its sixty vehicles, the addresses at its gate and of its cranes, and a DNS server that is off for two minutes, from port_night.py
python3 code/make_a2_0301_data.py       # flat A2.3.1: one postbox for 31 players, two answers from one club, a rude note, addresses of version 6, a museum, three devices and three sites, from one_postbox.py
python3 code/make_a2_0302_data.py       # flat A2.3.2: three offers for one camera, twenty cameras on one radio, a memory card against a cable, the way to Tokyo and three jobs, from media.py
python3 code/make_a2_0303_data.py       # flat A2.3.3: a long letter on seven cards by three ways, tables that copy it, a list of arrivals, labels, a queue and the size of a card, from long_letter.py
python3 code/make_a2_0304_data.py       # flat A2.3.4: the map and the lists of six tables, the closed ways, who hears the news when, a part of a range of addresses and the lines of a fire service, from six_tables.py
python3 code/make_a2_03_party_data.py   # the problem set of A2.3: one letter of six pages on three ships, an order and a year of accounts by steamer or by telegraph, and three captains when a way is closed, from three_ships.py
python3 code/make_a2_0401_data.py       # flat A2.4.1: the guard's list, nine notes, a notebook, two kinds of list, four slips off the board, rules of a firewall and the table of a router, from first_fit.py
python3 code/make_a2_0402_data.py       # flat A2.4.2: a table full of empty cards, a lock that is tried out, a note changed on its way, a slip with a gap, a log and the days of a hole, from spoilers.py and club.py
python3 code/make_a2_0403_data.py       # flat A2.4.3: two checks in a row, one missing, the other order and a flood, 40 odd notes, passwords, six measures, 1,000 parking machines and a false mail as a test, from two_checks.py
python3 code/make_a2_0404_data.py       # flat A2.4.4: one key and two keys by remainders of 31, stamps, five certificates, from two_keys.py
python3 code/make_a2_04_party_data.py   # the problem set of A2.4: five messages, a list that comes late and the log of a bank, from one_evening.py
python3 code/picture_cards.py           # the rows of Blk 3, an estate's picture cards: its own checks, each count by SQL and again in plain Python
python3 tools/make-db.py                # the rows that typed SQL runs on, each database with a second set of rows
python3 code/first_saturday.py           # the log of the first Saturday in fourteen columns, cut into tables and joined again: its own checks
python3 code/normal_forms.py            # rules between the columns of a table: what a column decides, the keys, and the form that is reached: its own checks
python3 code/three_estates.py           # the lists of swaps of three estates, each with its own way to write a day and a state: its own checks, each row by SQL and again in plain Python
python3 code/make_a3_0101_data.py       # flat A3.1.1: one sheet and three tables with the same facts, a table of wishes, four places that had to do without, five kinds of data and the pots of a kiln, from picture_cards.py
python3 code/make_a3_0201_data.py       # flat A3.2.1: the plan of the book on three pages, a note about a new table and five changes at noon, from three_pages.py
python3 code/make_a3_0202_data.py       # flat A3.2.2: the boxes, lines and signs of every diagram, checked against the rows of the cards by er_lines.py
python3 code/make_a3_0203_data.py       # flat A3.2.3: what a column does with a value that somebody types into it, from column_types.py, a small model of the types of MySQL 8.0
python3 code/make_a3_0204_data.py       # flat A3.2.4: the plans of two tables, and rows that knock at them, sent to SQLite by rows_that_knock.py
python3 code/make_a3_0205_data.py       # flat A3.2.5: the log of the first Saturday, its rules with an arrow and small tables, from first_saturday.py and normal_forms.py
python3 code/make_a3_0206_data.py       # flat A3.2.6: the same evening as a typed sheet and as a log, and the tables of the questions, from first_saturday.py
python3 code/make_a3_0207_data.py       # flat A3.2.7: the board on the wall, and how many rows one reading of it looks at, from copied_title.py
python3 code/make_a3_0301_data.py       # flat A3.3.1: slips for the laptop and what each of them touches, from slips.py
python3 code/make_a3_0302_data.py       # flat A3.3.2: two tables side by side and rows in heaps, from two_tables.py, recall.json and toilets.json
python3 code/make_a3_0303_data.py       # flat A3.3.3: tables before and after a change, from change_rows.py, grounds.json, storms.json and toys.json
python3 code/make_a3_0304_data.py       # flat A3.3.4: groups of rows and their totals, from nobody_has_six.py, corals.json, cameras.json and lamps.json
python3 code/make_a3_0305_data.py       # flat A3.3.5: the board at two moments and the list on paper, from wall_board.py
python3 code/make_a3_0306_data.py       # flat A3.3.6: a swap typed into the book line by line, with a power cut after each, from half_a_swap.py
python3 code/make_a3_0401_data.py       # flat A3.4.1: the back of a card as rows and as a document, and a map in squares, from store_shapes.py
python3 code/make_a3_0402_data.py       # flat A3.4.2: a month of swaps from three estates, each written in another way, from three_estates.py
python3 code/make_a3_0403_data.py       # flat A3.4.3: a cube of swaps and its sums, some albums and some points, from swap_cube.py
python3 code/make_a3_0404_data.py       # flat A3.4.4: fourteen copies on the machines of three cities, from three_cities.py
python3 code/make_a3_01_party_data.py   # the problem set of A3.1, the mixed review of Blk 3: an estate whose trees have numbers, from tree_book.py
python3 code/make_a3_02_party_data.py   # the problem set of A3.2: six lines of the public file of resale flats, from resale_lines.py
python3 code/make_a3_03_party_data.py   # the problem set of A3.3: one Saturday evening of buskers, from book_the_hour.py and buskers.json
python3 code/make_a3_04_party_data.py   # the problem set of A3.4: a map with eight cases, from near_and_soon.py
python3 code/make_a4_0101_data.py       # flat A4.1.1: four sounds with a maker, four without, three nights with points, the hours that names cost and three pictures of sounds, from three_jobs.py
python3 code/make_a4_0102_data.py       # flat A4.1.2: the bytes of a night, the looks that learning and deciding take, three machines with their speeds, watts and prices, and a chip, from which_machine.py
python3 code/make_a4_0201_data.py       # flat A4.2.1: a log of nine lines and its repairs, two scales, two units, the steps in another order, a form, five ropes and a satellite, from clean_log.py
python3 code/make_a4_0202_data.py       # flat A4.2.2: every cut through five columns, every set of them, a list of cries, four signs on a train and two magnets, from choose_columns.py
python3 code/make_a4_0203_data.py       # flat A4.2.3: the squares of a field with one, two and six columns, two boxes and one number for both, rows of chance and a swan of ice, from fewer_columns.py
python3 code/make_a4_0301_data.py       # flat A4.3.1: five nights with the computer’s line, hers and two with a wrong number, the chairs, the soap, the braking rule, the lifts and the bone, from straight_line.py
python3 code/make_a4_0302_data.py       # flat A4.3.2: five and twelve sounds on a field, votes of their neighbours, a tree of questions and the same tree after one wrong label, from neighbours.py and cuts.py
python3 code/make_a4_0303_data.py       # flat A4.3.3: eight later sounds with one and with five neighbours, four values of k, forty more sounds, a fever study, a search and a camera over a beach, from four_counts.py
python3 code/make_a4_0304_data.py       # flat A4.3.4: eight sounds without a maker and two centres that move, one sound far away, homes, lamps and the colours of a picture, from groups.py
python3 code/make_a4_0305_data.py       # flat A4.3.5: the twelve nights with five things, two rules and the groups of the Apriori algorithm, from twelve_nights.py, and the counts of five other lists
python3 code/make_a4_0306_data.py       # flat A4.3.6: a tray with its ways and numbers, three runs of a robot, twelve nights in three rooms and two towels, from marble_tray.py
python3 code/make_a4_0307_data.py       # flat A4.3.7: four nights of eight hours, one round of breeding, a list of chance, a walk on a grid and two runs of one program, from breed_a_night.py
python3 code/make_a4_0308_data.py       # flat A4.3.8: a neuron that judges sounds, one that learns from four sounds, two neurons in front of a third, one weight with four rates, from one_small_sum.py
python3 code/make_a4_0309_data.py       # flat A4.3.9: small pictures of sounds, two filters that run over them, pooling, a photo on its way through seven stations, from window_of_nine.py
python3 code/make_a4_0310_data.py       # flat A4.3.10: three models for one sound, a field with their borders, networks of several sizes on one test, from three_boxes.py
python3 code/make_a4_0401_data.py       # flat A4.4.1: one month of sounds and its letters, three months, a picture and a term of essays, from month_of_letters.py
python3 code/make_a4_0402_data.py       # flat A4.4.2: one flat’s water meter by the month and by the hour, and a box that remembers, from meter_hours.py and three_weeks.json
python3 code/make_a4_01_party_data.py   # the problem set of A4.1: games of Chinese chess that a program plays against itself, two bills of a rented machine, and a phone with ten seconds for a move, from ten_seconds.py
python3 code/make_a4_02_party_data.py   # the problem set of A4.2: ten loose buttons in their real size, measured in three units, a cabinet with a drawer for every kind, and a factory, from loose_buttons.py
python3 code/make_a4_03_party_data.py   # the problem set of A4.3: sixteen jars of sambal, what a table says of them, two programs that look for another one, and a test on fifty, from can_tahan.py
python3 code/make_a4_04_party_data.py   # the problem set of A4.4: a pair of glasses that write what people say, three guests and three lunches, from glasses_that_write.py
python3 code/make_b2_0101_data.py       # flat B2.1.1: runs the printed listings in Python and in Java
python3 code/make_b2_0102_data.py       # flat B2.1.2: runs the printed listings and cuts the lines of the chat
python3 code/make_b2_0103_data.py       # flat B2.1.3: runs the printed listings to their end, or to the message that stops them
python3 code/make_b2_0104_data.py       # flat B2.1.4: runs the printed function, its first version and what a debugger shows of it
python3 code/make_b2_01_party_data.py   # the problem set of B2.1: the bingo listings, the changed calls and the two tries, in Python and in Java
python3 code/make_b2_0201_data.py       # flat B2.2.1: runs the two records of the worked example in Python and in Java, and measures a list as it grows
python3 code/make_b2_0202_data.py       # flat B2.2.2: the game in both languages, the board, the walks, the lamps, the roof, the model
python3 code/make_b2_0203_data.py       # flat B2.2.3: the pile call by call in both languages, the listings of the questions, the model of return orders
python3 code/make_b2_0204_data.py       # flat B2.2.4: the line call by call in both languages, the listings of the questions, the model of the court
python3 code/make_b2_02_party_data.py   # the problem set of B2.2: the fridge and its program in both languages, and what the five questions give
python3 code/make_b2_0301_data.py       # flat B2.3.1: the juice machine in both languages, the first cup line by line, the listings of the questions
python3 code/make_b2_0302_data.py       # flat B2.3.2: the chain of tests in both languages, the gates of the worked count, the listings of the questions
python3 code/make_b2_0303_data.py       # flat B2.3.3: four pairs of loops in both languages, the worked bowl test by test, the listings of the questions
python3 code/make_b2_0304_data.py       # flat B2.3.4: runs the notices in Python and Java, films one call
python3 code/make_b2_03_party_data.py   # the problem set of B2.3: the game of pass the parcel in both languages, and what the five questions give
python3 code/make_b2_0401_data.py       # flat B2.4.1: counts the comparisons of the printed code
python3 code/make_b2_0403_data.py       # flat B2.4.3: runs the printed sorts and counts their looks and swaps
python3 code/make_b2_0404_data.py       # flat B2.4.4: runs the printed recursion and watches its pile of calls
python3 code/make_b2_0405_data.py       # flat B2.4.5: runs the printed functions and keeps every call and its return
python3 code/make_b2_04_party_data.py   # the problem set of B2.4: the trails, the rows and the listings of the mixed review
python3 code/make_b2_0501_data.py       # flat B2.5.1: the count, the chat and the packets as files, each program in a folder of its own, in both languages
python3 code/make_b2_05_party_data.py   # the problem set of B2.5, for the whole block: the time capsule and its listings, in both languages
python3 code/make_b1_0101_data.py       # unit B1.1.1: the counts of trolleys, the reports, the ideas, the lift, the bill and the meeting day, each checked against its model
python3 code/make_b1_0102_data.py       # unit B1.1.2: a move into the tenth floor: parts and their waits, the trolley's steps, two models of a lift and the block as a grid, each checked against its model
python3 code/make_b1_0103_data.py       # unit B1.1.3: the trolley report page in five weeks: a first table, three rules for a count, a gate and its log, rules on photos, reports by the hour and two rounds, each checked against its model
python3 code/flowchart_model.py         # the walker of flowcharts: its own checks
python3 code/make_b1_0104_data.py       # unit B1.1.4: the charts of the poll, the count and the games, each walked by its model
python3 code/movie_night_model.py       # the wet-weather plan of the movie night: its own checks
python3 code/make_b1_01_party_data.py   # the problem set of B1.1: the chart of the movie night walked by its model, the log and the parts of the set-up
python3 code/make_b3_0101_data.py       # flat B3.1.1: one job for the row of coin machines written with three lists and with one class, in both languages, the afternoon of coins and the report at closing time
python3 code/make_b3_0102_data.py       # flat B3.1.2: the weighing machine in both languages and its class box read off the code, the boxes and lines of the questions, the stepper
python3 code/make_b3_0103_data.py       # flat B3.1.3: the row of chairs in both languages, each change of the questions run in both, and the two changes where they differ
python3 code/make_b3_0104_data.py       # flat B3.1.4: the class Ride in both languages with its class box, the worked morning, and the listings and given numbers of the questions
python3 code/make_b3_0105_data.py       # flat B3.1.5: the claw machine with private attributes, what each language does at the glass, a second inside, and four small classes, in both languages
python3 code/make_b3_01_party_data.py   # the problem set of B3.1: the candy floss carts in both languages with their class box, the night watched line by line, and what the five questions give
python3 code/make_b3_0201_data.py       # flat B3.2.1: the family of Machine, Claw and Ride with its diagram, the runs of the changed lines in both languages, the counts of lines, and the small classes of the questions
python3 code/make_b3_0202_data.py       # flat B3.2.2: the technician's round in both languages, the two methods of one name, what each language does with the changed lines, the torch, the greeting cards and the class box of the hair dryer
python3 code/make_b3_0203_data.py       # flat B3.2.3: the abstract Machine in both languages with the family diagram, what each language refuses and when, four compiler messages, the sticker machine, the money boxes and the interface of the torch
python3 code/make_b3_0204_data.py       # flat B3.2.4: a coin box in every machine, machines in a row, and six small worlds, in Python and Java
python3 code/make_b3_0205_data.py       # flat B3.2.5: the ledger, the workshop and the claw's watchers with their diagram, the worked runs and the runs of the questions in both languages, and the count of lines of the program in the Relak corner
python3 code/make_b3_02_party_data.py   # the problem set of B3.2: the diagram of next year, the last night watched line by line and three evenings of closing time, in both languages
python3 code/make_b4_0101_data.py       # flat B4.1.1: the promise of a credit book kept by two classes, in both languages, what each class holds after the program, and the copy with one sign changed
python3 code/make_b4_0102_data.py       # flat B4.1.2: one queue as numbered chairs and as a linked list, run in both languages on every queue of 2 to 12 people, with the pictures, the events and the tables of the questions
python3 code/make_b4_0103_data.py       # flat B4.1.3: the insert in three kinds of linked list with its drawings, the listings of the questions in both languages, and the drawings of a ring, of two walks and of a museum's list
python3 code/tree_model.py              # search trees as plain tuples: its own checks
python3 code/make_b4_0104_data.py       # flat B4.1.4: the search tree in both languages, the worked tree while a strip comes in and while one goes out, and the trees and lists of the questions
python3 code/make_b4_0105_data.py       # flat B4.1.5: the photos of a phone and of its back-up as two circles, and six listings run in both languages, two of them on every pair of small sets
python3 code/slots_model.py             # hash tables as plain lists, both ways to handle a collision: its own checks
python3 code/make_b4_0106_data.py       # flat B4.1.6: the hash table in both languages, the worked table with both ways to handle a collision, and the tables of the questions
python3 code/make_b4_01_party_data.py   # the problem set of B4.1: a dry cleaner's shop in both languages, with its rail, its table and its tree at noon, and the listings that the questions are about
sh tools/get-fonts.sh                   # the open fonts, checked by checksum
python3 tools/make-signs.py             # the signs for union, intersection and subset, drawn for print and for the site (needs fonttools and brotli)
python3 tools/make-cards.py             # the eight picture cards of Blk 3 and their back (needs fonttools)

# The plans are read from blueprint/, so the root of every Typst run is the books folder.
# A booklet of a level: cover, the page of its block, guide, every flat, the key plans, the page about the making.
# A booklet of a top level, the problems: cover, the sets of the block, their key plans, the page about the making.
# The pages are typeset and checked four booklets at a time.
booklets='blk-1-level-1 blk-1-level-2 blk-1-level-3 blk-1-level-4 blk-1-level-5 blk-2-level-1 blk-2-level-2 blk-2-level-3 blk-2-level-4 blk-2-level-5 blk-3-level-1 blk-3-level-2 blk-3-level-3 blk-3-level-4 blk-3-level-5
  blk-4-level-1 blk-4-level-2 blk-4-level-3 blk-4-level-4 blk-4-level-5 playground
  blk-5-level-1 blk-5-level-2 blk-5-level-3 blk-5-level-4 blk-5-level-5 blk-5-level-6
  blk-6-level-1 blk-6-level-2 blk-6-level-3 blk-6-level-4'
mkdir -p booklets
{ echo "sample sample/same-same-but-different-sample-pages"
  for b in $booklets; do echo "$b booklets/same-same-but-different-$b"; done
} | xargs -P 4 -L 1 sh -c '
  typst compile --root . --font-path typeset/fonts/ttf --ignore-system-fonts "typeset/$1.typ" "$2.pdf" && echo "Built books/$2.pdf"' build

# the pages against the plan: pages, questions, marks, doors, letters, and the problem sets
node tools/check-pages.js typeset/sample.typ $(for b in $booklets; do echo "typeset/$b.typ"; done)

# the site's marking data against the plans, and the sorts that the site runs against the printed Python
node tools/check-site.js

# Typst writes the time into each PDF. Put back the PDFs whose pages did not change, and give the others today's date.
if command -v pdftoppm >/dev/null && python3 -c "import PIL, pypdf" 2>/dev/null; then python3 tools/editions.py; fi

# every bookmark, code, line of a cover and date in the PDFs, against the site's data
if python3 -c "import pypdf" 2>/dev/null; then python3 tools/check-links.py; fi

# the paper, the type and the small print of every PDF
if command -v pdffonts >/dev/null && python3 -c "import pypdf" 2>/dev/null; then python3 tools/check-booklets.py; fi
