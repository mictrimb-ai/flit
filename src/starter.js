import {makeCard,uid} from './engine.js'
const sets=[
['World Geography','globe',[
['What is the highest mountain in Japan?','Mount Fuji','It’s a volcano on the island of Honshu.','At 3,776 metres, this volcanic peak is high enough to hold snow for much of the year.','fuji',['Fuji','Mt Fuji','Mt. Fuji','Fuji-san','Fujisan','富士山']],
['What is the largest hot desert on Earth?','The Sahara','It spans much of North Africa.','The word “hot” matters. Antarctica is a desert too, and it covers more land.','desert',['Sahara','Sahara Desert','The Sahara Desert']],
['Which river carries the most water to the ocean?','The Amazon','It flows east across northern Brazil.','Its vast drainage basin gathers rain from the Andes and the surrounding rainforest.','river',['Amazon','Amazon River','The Amazon River']],
['Which ocean lies between Africa and Australia?','Indian Ocean','Its northern edge meets South Asia.','Trace a line from Madagascar to Perth. The whole crossing is in this ocean.','coast',['The Indian Ocean']],
['Which country surrounds Lesotho on every side?','South Africa','Think of the far south of the African continent.','A country entirely enclosed by one other country is an enclave.'],
['What is the capital of Australia?','Canberra','The city lies between Sydney and Melbourne.','A purpose-built capital resolved the rivalry between the two larger cities.'],
['Which imaginary line separates the north and south hemispheres?','The equator','It marks zero degrees of latitude.','Latitude measures distance north or south from this line.','',['Equator']],
['Which mountain range follows the west coast of South America?','The Andes','The range runs through Chile and Peru.','An oceanic plate diving beneath South America helped lift these mountains.','',['Andes','Andes mountains']],
['What is the world’s deepest freshwater lake?','Lake Baikal','This Siberian lake sits in a rift valley.','Its basin is opening as the crust stretches apart.','',['Baikal']],
['Which two continents meet at the Strait of Gibraltar?','Europe and Africa','Spain and Morocco face each other.','The strait connects the Atlantic Ocean to the Mediterranean Sea.','',['Africa and Europe']],
['Which country has the longest coastline?','Canada','Its northern territory includes an immense archipelago.','Thousands of Arctic islands contribute to its coastline.'],
['What is the capital of New Zealand?','Wellington','It is at the southern tip of the North Island.','Wellington sits across the Cook Strait from the South Island.']
]],
['Everyday Spanish','sun',[
['How do you say “Good morning” in Spanish?','Buenos días','Use the plural of día.','Literally “good days.” The greeting is used until around lunchtime.'],
['How do you say “See you tomorrow”?','Hasta mañana','Start with the word for “until.”','Mañana can mean tomorrow or morning, depending on context.'],
['How do you say “Thank you very much”?','Muchas gracias','Gracias needs a feminine plural adjective.','Muchas agrees with gracias.'],
['Ask “Where is the station?”','¿Dónde está la estación?','Use estar for location.','Remember the accent on dónde in questions.','',['Dónde está la estación']],
['Ask for the bill politely.','La cuenta, por favor.','The bill is la cuenta.','This is a common phrase at a restaurant.','',['La cuenta por favor']],
['How do you say “I am hungry”?','Tengo hambre','Use tener instead of estar.','In Spanish you literally have hunger.'],
['How do you say “I don’t understand”?','No entiendo','The verb is entender.','Add no before the verb.'],
['What does “de nada” mean after someone thanks you?','You’re welcome','Think of a reply to gracias.','Literally “of nothing.”','',["You're welcome",'You are welcome']],
['How do you say “I need help”?','Necesito ayuda','Start with necesito.','Ayuda is the noun for help.'],
['What does “a la izquierda” mean?','To the left','It is the opposite of a la derecha.','Gira a la izquierda means turn left.','',['Left','On the left']],
['How do you say “I like coffee”?','Me gusta el café','Start with me gusta.','The coffee is the subject that pleases you.'],
['How do you say “Good night”?','Buenas noches','Noche is feminine.','Use this both as an evening greeting and when going to bed.']
]],
['Biology Basics','leaf',[
['Which organelles make most of a human muscle cell’s ATP during aerobic respiration?','Mitochondria','They contain a highly folded inner membrane.','The folds increase the area available for energy production.','',['The mitochondria']],
['What molecule stores hereditary information in cells?','DNA','Its structure is a double helix.','The sequence of bases encodes information.','',['Deoxyribonucleic acid']],
['What process lets plants use light to make sugars?','Photosynthesis','The name combines “light” and “putting together.”','Plants use carbon dioxide and water and release oxygen.'],
['What is the basic structural unit of life?','The cell','Bacteria consist of just one.','A cell has a membrane, genetic material and machinery for living processes.','',['Cell','A cell']],
['Which protein carries oxygen in human red blood cells?','Hemoglobin','Its iron-containing groups bind oxygen.','Each hemoglobin molecule can carry up to four oxygen molecules.','',['Haemoglobin']],
['What structures assemble proteins from amino acids?','Ribosomes','They read messenger RNA.','A ribosome moves along an RNA template one codon at a time.'],
['Which pigment gives most leaves their green color?','Chlorophyll','It absorbs red and blue light.','More green light is reflected or transmitted.'],
['What is the diffusion of water across a selectively permeable membrane called?','Osmosis','The name begins with O.','Water tends to move toward the side with lower water potential.'],
['What type of division produces two genetically identical daughter nuclei?','Mitosis','It is used during growth and repair.','Meiosis produces genetically varied cells with fewer chromosomes.'],
['Which organ produces insulin?','The pancreas','It sits behind the stomach.','Beta cells in the pancreas release insulin when blood glucose rises.','',['Pancreas']]
]],
['Art History','palette',[
['Who painted The Starry Night in 1889?','Vincent van Gogh','He painted it while living in Saint-Rémy.','The swirling sky combines the view from his window with an imagined village.','',['Van Gogh']],
['Which movement took its name from Monet’s Impression, Sunrise?','Impressionism','The answer starts with the first word of the title.','A critic used the word mockingly after an exhibition in 1874.'],
['Who sculpted the marble David now in Florence’s Accademia Gallery?','Michelangelo','He also painted the Sistine Chapel ceiling.','The sculpture shows David before he faces Goliath.','',['Michelangelo Buonarroti']],
['Who made the woodblock print The Great Wave off Kanagawa?','Katsushika Hokusai','The print is part of a series of views of Mount Fuji.','Look for Mount Fuji in the distance beneath the wave.','',['Hokusai']],
['What is a painting on fresh, wet plaster called?','Fresco','The Italian word means fresh.','As the plaster dries, it binds the pigment to the wall.','',['A fresco']],
['Who painted The Persistence of Memory, with its melting clocks?','Salvador Dalí','He was a Spanish Surrealist.','The tiny painting dates from 1931.','',['Dalí']],
['What term describes strong contrasts of light and dark in painting?','Chiaroscuro','The Italian words mean light and dark.','Artists use the contrast to suggest volume on a flat surface.'],
['Which two artists pioneered Cubism?','Pablo Picasso and Georges Braque','A Spanish painter and a French painter.','They broke familiar objects into overlapping views.','',['Picasso and Braque','Braque and Picasso','Georges Braque and Pablo Picasso']],
['Who painted Girl with a Pearl Earring?','Johannes Vermeer','He worked in Delft in the seventeenth century.','The painting is a tronie, a study of a character or expression.','',['Vermeer']],
['What is the art of arranging small pieces of stone or glass into a picture?','Mosaic','The small pieces are called tesserae.','The pieces can be set into mortar to decorate a wall or floor.','',['A mosaic']]
]]]
export function starter(){
 const db={version:1,decks:[],cards:[],logs:[],goal:20,mode:'flip'}
 for(const [name,style,rows] of sets){
   const deck=uid()
   db.decks.push({name,style,id:deck})
   db.cards.push(...rows.map(([q,a,h,note,art,alt])=>({...makeCard(deck,q,a,h,note,art),alt:alt||[]})))
 }
 db.current=db.decks[0].id
 return db
}
