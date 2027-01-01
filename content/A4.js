/* A4 Machine learning: The Learning Greenhouse */
const JA = body => `public class Main {\n${body}\n}`;

/* ===================== A4.1 Machine learning fundamentals ===================== */
CASE('A4.1.1', [
  story(`<p>Mira’s phone unlocks when it sees her face, her music app knows she likes lo-fi on rainy evenings, and a hawker-stall app guesses she wants chicken rice before she types. “Nobody wrote an <code>if</code> statement for my taste in music,” she says. Bit beams: “Right. The computer <b>learned</b> it from examples. Welcome to the Learning Greenhouse, where we grow models instead of writing rules.”</p>`),
  `<p><span class="keyterm">Machine learning (ML)</span> is a branch of artificial intelligence in which computers learn patterns from data and improve at a task with experience, instead of following only hand-written rules.</p>`,
  { w: 'cards', id: 'c1', title: 'Meet the five kinds of learners', cards: [
    ['🧑‍🏫 Supervised learning', 'Learns from <b>labelled</b> examples (input + correct answer). Predicts a category (<b>classification</b>: spam or not?) or a number (<b>regression</b>: tomorrow’s temperature?).'],
    ['🧭 Unsupervised learning', 'Finds structure in <b>unlabelled</b> data by itself: groups (clustering), associations, or simpler representations.'],
    ['🎮 Reinforcement learning', 'An <b>agent</b> learns by trial and error, taking actions in an environment and receiving <b>rewards</b> or penalties.'],
    ['🧠 Deep learning', 'Uses artificial neural networks with many layers to learn complex patterns from huge data sets: images, speech, language.'],
    ['🔁 Transfer learning', 'Reuses a model already trained on one task as the starting point for a related task, saving data and training time.']] },
  { w: 'bins', id: 'b1', title: 'Which kind of learning?', bins: ['Supervised', 'Unsupervised', 'Reinforcement', 'Transfer'], items: [
    ['Predicting house prices from 10,000 past sales with known prices', 0, 'Every example comes with the right answer (the price), so there are labels to learn from.'],
    ['Grouping shoppers into segments nobody has defined yet', 1, 'No labels exist. The algorithm has to find the groups by itself.'],
    ['A robot vacuum improving its route by bumping into things less', 2, 'It learns from the consequences of its own actions: trial, error and reward.'],
    ['Adapting an image model trained on everyday photos to spot skin conditions', 3, 'A model trained for one job is reused as the head start for a related one.'],
    ['Flagging emails as spam using emails users already marked', 0, 'The users’ “spam” marks are the labels.'],
    ['An AI learning to play a racing game by maximizing its score', 2, 'The score is a reward, and the AI improves by playing.']],
    why: 'Three quick questions sort most cases. Are there labels? Is something acting and being rewarded? Is an existing model being reused?' },
  { w: 'match', id: 'm1', title: 'ML out in the wild', pairs: [
    ['Finding that people who buy noodles also buy eggs', 'Market basket analysis'],
    ['Spotting tumours in MRI scans', 'Medical imaging diagnostics'],
    ['Translating a menu from Japanese to English', 'Natural language processing'],
    ['A self-driving car recognizing pedestrians and cyclists', 'Object detection and classification'],
    ['A warehouse robot finding its way around shelves', 'Robotics navigation'],
    ['Deciding whether product reviews are happy or angry', 'Sentiment analysis']], why: 'Six jobs you’ll keep bumping into in this land: baskets, scans, language, objects, robots and feelings.' },
  clue('One job, a whole team of learners', `<p>Real systems rarely use just one kind of learning. Take a tool that reads X-rays:</p><ul><li>It is <b>supervised</b>, because doctors have already labelled thousands of past scans “healthy” or “fracture”.</li><li>It is <b>deep</b>, because a many-layered network can discover the tell-tale shapes in an image for itself. Nobody has to describe what a hairline crack looks like.</li><li>It leans on <b>transfer learning</b>, because labelled medical scans are scarce (privacy, rare conditions, busy experts). So it starts from a network that already learned to see edges and textures from millions of everyday photos.</li></ul><p>Meanwhile a warehouse robot finding its way uses <b>reinforcement</b> learning, and a shop discovering which items sell together uses <b>unsupervised</b> learning. Match the learner to what the data and the job look like.</p>`),
  { w: 'quiz', id: 'q1', title: 'The clinic’s puzzle', q: 'A small clinic has just 300 labelled scans of a rare bone condition. That’s far too few to train a deep network from scratch. What’s the smart move?', options: ['Fine-tune a network that was trained on millions of other images', 'Drop the labels and let clustering find the groups in the scans', 'Let an agent guess each diagnosis and reward it when patients recover', 'Copy each scan many times until there are a million to train on'], answer: 0,
    hints: [null, 'The labels are the most precious thing the clinic has. Why throw them away?', 'Trial and error is fine in a video game. Would you want it tried on real patients?', 'A million copies of 300 scans still hold only what 300 scans can teach. Is there a way to borrow knowledge that already exists?'],
    why: 'That’s transfer learning: borrow what a big model already knows about seeing, and spend the scarce scans teaching it the last, specialized step.' },
  tok(`If a model learns from past human decisions, does it learn knowledge, or just our habits? What does it mean for a machine to “know” something?`),
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Pick an app you use daily. Which kind of machine learning do you think it uses, and what data might it learn from?' }
]);

CASE('A4.1.2', [
  story(`<p>Training a giant language model needs a warehouse full of humming chips; recognizing a face on Mira’s phone happens in a split second on a chip smaller than a fingernail. Same field, totally different hardware. Bit hands Mira a parts catalogue.</p>`),
  table(['Hardware', 'What it is', 'Great for'], [
    ['<b>GPU</b> (graphics processing unit)', 'Thousands of simple cores doing the same maths in parallel', 'Training and running neural networks; the workhorse of deep learning'],
    ['<b>TPU</b> (tensor processing unit)', 'Google’s chip specialized for tensor (multi-dimensional array) maths', 'Very large training jobs in the cloud'],
    ['<b>ASIC</b> (application-specific integrated circuit)', 'A chip designed for one job only: fast and energy-efficient, but not reprogrammable', 'Mass-produced devices, e.g. a phone’s neural engine'],
    ['<b>FPGA</b> (field-programmable gate array)', 'A chip whose circuits can be reconfigured after manufacture', 'Prototyping, low-latency inference, changing algorithms'],
    ['<b>Edge devices</b>', 'Phones, cameras, sensors and microcontrollers running models locally', 'Real-time, private, offline inference (no round trip to the cloud)'],
    ['<b>Cloud platforms</b>', 'Rented computing (AWS, Azure, Google Cloud) on demand', 'Scaling up for training without buying hardware'],
    ['<b>HPC centres</b> (high-performance computing)', 'Supercomputers with huge numbers of linked processors', 'Scientific ML: climate, protein folding, physics']
  ]),
  `<p>Which of these you need depends on <b>what stage</b> your project is at:</p>`,
  table(['Stage', 'What’s happening', 'Typical hardware'], [
    ['Developing and testing', 'Writing code, trying ideas on small samples of data', 'An ordinary laptop or desktop with a multi-core CPU and an SSD'],
    ['Preparing the data', 'Cleaning and reshaping big data sets, building features', 'A beefy workstation or server: strong CPUs, lots of RAM, large fast storage'],
    ['Training (especially deep learning)', 'Adjusting millions of parameters over and over', 'Servers packed with high-end GPUs (or TPUs), plus fast storage for data and saved checkpoints'],
    ['Running at scale (production)', 'Serving predictions to thousands or millions of users', 'Cloud platforms or data-centre servers that scale up and down on demand'],
    ['Edge computing', 'Predicting right where the data is born: in the phone, the car, the camera', 'Small, low-power chips with modest storage. Answers are instant and the data never leaves the device']
  ]),
  bit(`Hardware moves fast, so don’t memorize numbers of gigabytes. Remember the questions instead: how big is the data, how complex is the model, how fast must the answer come, and how much power and money do you have?`),
  clue('Training vs inference', `<p><b>Training</b> (learning from data) needs massive compute and memory, usually GPUs/TPUs in data centres. <b>Inference</b> (using the trained model to predict) needs much less, so it can often run on edge devices. Also consider: <b>processing power</b>, <b>storage</b> for data sets, <b>memory</b>, <b>energy use</b>, <b>latency</b> and <b>cost</b>.</p>`),
  { w: 'design', id: 'd1', title: 'Hardware on a budget', q: 'A start-up building a plant-doctor AI has <b>50 credits</b> to spend on hardware. Cover all three jobs.', budget: 50, unit: 'credits', over: 'Spent',
    needs: [['train', 'Train the image model on two million photos'], ['field', 'Run the finished model inside 200 battery-powered greenhouse cameras that have no internet'], ['change', 'Run a pricing model that the team rewrites every week and that must answer with almost no delay']],
    parts: [
      ['Rent a GPU cluster for a month', 20, ['train'], 'Thousands of cores doing the same sums side by side: exactly what training needs.'],
      ['Train on the office laptops’ CPUs', 5, [], 'CPUs can do it, far too slowly for millions of images.'],
      ['Edge AI chips for the cameras', 15, ['field'], 'Small, low-power processors that run a trained model on the device itself.'],
      ['A custom ASIC for the cameras', 60, ['field'], 'Unbeatable per chip once you make millions. For 200 cameras the design cost is absurd.'],
      ['Send every photo to the GPU cluster instead', 5, [], 'That needs the internet connection the cameras do not have.'],
      ['An FPGA board', 10, ['change'], 'Hardware you can rewire by loading a new configuration: fast, and happy to change every week.'],
      ['An ASIC for the pricing model', 40, [], 'An ASIC’s logic is fixed on the day it is made. Next week’s rewrite would need a new chip.']
    ],
    why: 'Match the hardware to the stage: massive parallel power for training, small efficient chips for running a model at the edge, an FPGA when the logic keeps changing, and an ASIC only when the design is frozen and the numbers are huge.' },
  { w: 'quiz', id: 'q1', title: 'Mira’s science project', q: 'Mira wants to train a small model on 500 rows of data about plant growth for the science fair. What does she need?', options: ['Her ordinary laptop', 'A rented cluster of eight GPUs', 'A custom-designed ASIC', 'Time on a national supercomputer'], answer: 0,
    hints: [null, 'Eight GPUs for 500 rows is like hiring a cargo ship to deliver one letter.', 'Designing a custom chip costs millions and takes months. The fair is next week!', 'Supercomputers are for jobs like climate models. How big is her data again?'],
    why: 'Small data and simple models train in seconds on a normal CPU. Reach for bigger hardware only when the job really demands it.' },
  { w: 'reflect', id: 'r', lp: 'balanced', q: 'Training big models uses huge amounts of electricity and water. How should we balance the benefits of AI against its environmental cost?' }
]);

/* ===================== A4.2 Data preprocessing (HL) ===================== */
CASE('A4.2.1', [
  story(`<p>Mira’s class collects data to predict which students will enjoy a coding camp. The spreadsheet is a crime scene: ages of 150, “Yes”, “yes”, “Y”, blank cells, the same student entered twice, and a column of favourite colours that has nothing to do with coding. Bit puts on a detective hat: “Garbage in, garbage out. Let’s clean.”</p>`),
  `<p><span class="keyterm">Data cleaning</span> means finding and fixing problems in raw data before training. A model can only be as good as the data it learns from.</p>`,
  table(['Problem', 'Example', 'What we might do'], [
    ['Outliers', 'Age = 150', 'Check whether it’s an error; correct, remove, or cap it'],
    ['Duplicates', 'The same student twice', 'Remove or merge duplicates'],
    ['Incorrect data', 'Postal code “12A456”', 'Validate and correct against rules or sources'],
    ['Irrelevant data', 'Favourite colour for a coding-interest model', 'Filter it out'],
    ['Improper formats', '“Yes”, “yes”, “Y”; dates written in three styles', 'Transform into one consistent format'],
    ['Missing data', 'Blank “hours coding per week”', 'Delete the row, or impute (fill) with mean, median, mode or a predicted value']
  ]),
  { w: 'bins', id: 'b1', title: 'Diagnose the dirty data', bins: ['Outlier', 'Duplicate', 'Missing', 'Bad format', 'Irrelevant'], items: [
    ['Height recorded as 17.2 m', 0, 'Far outside anything possible for a person: an outlier, probably a typing slip.'],
    ['Two identical rows for order #881', 1, 'The same record counted twice would tilt the model towards it.'],
    ['Blank email field', 2, 'Nothing there at all.'],
    ['Prices written as “$5”, “5.00 SGD” and “five”', 3, 'The same value written three ways. A model would see three different things.'],
    ['Shoe size in a model predicting exam results', 4, 'It has nothing to do with the thing being predicted.'],
    ['Date of birth missing for 12 people', 2, 'Gaps to fill in sensibly, or rows to drop.']],
    why: 'Every one of these would quietly teach a model something false. Cleaning is not glamorous, but it is where good models start.' },
  `<p>After cleaning, features often need rescaling so that one big-numbered feature (salary in thousands) doesn’t drown out a small one (age):</p>`,
  terms([['Normalization (min-max scaling)', 'Rescales values to a fixed range, usually 0 to 1: x′ = (x − min) / (max − min). Sensitive to outliers.'], ['Standardization (z-score)', 'Rescales to mean 0 and standard deviation 1: z = (x − mean) / std. Better when data has outliers or a roughly normal distribution.']]),
  { w: 'scaler', id: 's1', title: 'Scaling lab', q: 'These are students’ heights in cm. Compare normalized and standardized values. Then add an outlier like 250 and watch what happens to each.', start: '150, 162, 171, 158, 190, 145, 166' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Deleting rows with missing data seems easy. Whose data might disappear, and how could that make a model unfair?' }
]);

CASE('A4.2.2', [
  story(`<p>Predicting a used car’s price, Mira’s data has 40 columns: age, mileage, brand, engine size… and the colour of the seller’s shoes. Bit squints: “Not every clue helps the case. Some just confuse the jury.”</p>`),
  `<p>A <span class="keyterm">feature</span> is an individual measurable property used as input to a model (a column). <b>Feature selection</b> chooses the most useful subset, which can improve accuracy, reduce overfitting, speed up training and make models easier to explain.</p>`,
  table(['Strategy', 'How it works', 'Pros and cons'], [
    ['<b>Filter methods</b>', 'Score each feature with a statistic (e.g. correlation with the target) before training; keep the top ones', 'Fast, model-independent; ignores how features work together'],
    ['<b>Wrapper methods</b>', 'Train models on different feature subsets and keep the best-performing subset (e.g. forward selection, backward elimination)', 'Often most accurate; slow and expensive'],
    ['<b>Embedded methods</b>', 'Selection happens during training (e.g. decision trees ranking features, LASSO shrinking weights to zero)', 'Efficient balance; tied to a specific model']
  ]),
  { w: 'multi', id: 'm1', title: 'Pick the useful clues', q: 'You’re predicting a used car’s price. Select the features worth keeping.', options: ['Car age', 'Mileage', 'Brand', 'Engine size', 'Seller’s shoe colour', 'Day of the week the ad was posted', 'Accident history'], answers: [0, 1, 2, 3, 6], why: 'Age, mileage, brand, engine size and accident history plausibly affect price. Shoe colour is irrelevant; the posting day is probably noise.' },
  { w: 'match', id: 'm2', title: 'Name the strategy', pairs: [['Rank features by correlation with price, keep the top 10', 'Filter method'], ['Try adding features one at a time, retraining each time, and keep the ones that improve accuracy', 'Wrapper method'], ['A decision tree naturally uses only the most informative splits', 'Embedded method'], ['“Height in cm” and “height in inches” both present: drop one', 'Removing redundant features']], why: 'Filter scores features before any training. Wrapper tries feature sets by training on them. Embedded lets the model choose while it trains.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Could removing a feature like “gender” from a hiring model fully remove bias? What other features might secretly carry the same information?' }
]);

CASE('A4.2.3', [
  story(`<p>A property website tracks 300 features per home. With only 2,000 homes in the data set, the model memorizes odd quirks and predicts badly. Bit explains with a game: “Find your friend in a corridor (1D), a field (2D), a building (3D)… now a 300-dimensional maze. Everyone ends up lonely and far apart.”</p>`),
  `<p>The <span class="keyterm">curse of dimensionality</span>: as the number of features (dimensions) grows, data becomes sparse, and models need far more data to learn reliably.</p>`,
  { w: 'cards', id: 'c1', title: 'Symptoms of the curse', cards: [
    ['🎯 Overfitting', 'With many features, the model can fit noise in the training data and generalize poorly.'],
    ['⏱️ Computational complexity', 'More features mean more calculations, longer training and more energy.'],
    ['🌌 Data sparsity', 'Points spread thinly through a huge space; most regions have no examples.'],
    ['📏 Distance metrics break down', 'In high dimensions, all points look roughly equally far apart, hurting K-NN and clustering.'],
    ['👀 Visualization', 'We can only plot 2 or 3 dimensions; patterns in 300 are invisible to us.'],
    ['📈 Sample size', 'The data needed grows rapidly (often exponentially) with the number of dimensions.'],
    ['💾 Memory usage', 'Storing and processing wide data sets takes a lot of memory.']] },
  clue('The cure: dimensionality reduction', `<p>Reduce the number of features while keeping the important information: <b>feature selection</b> (keep a subset) or <b>feature extraction</b> (combine features into fewer new ones, e.g. <b>principal component analysis, PCA</b>, which merges correlated features like “number of rooms” and “floor area” into one “size” component, or <b>linear discriminant analysis, LDA</b>, which looks for the combinations that best pull the labelled classes apart).</p><p>What you gain: models that <b>perform better</b> (less overfitting), <b>less computing</b> and storage, data you can actually <b>plot</b> in 2D or 3D, and patterns that are <b>easier to analyse</b>.</p>`),
  { w: 'quiz', id: 'q1', title: 'Spot the reduction', q: 'A data set has “floor area”, “number of rooms” and “number of bathrooms”, all strongly correlated. PCA combines them into one “home size” component. What has happened?', options: ['Feature extraction: three features become one new feature', 'Feature selection: two of the three columns are dropped', 'Data cleaning: the repeated information is removed as an error', 'Normalization: the three columns are put on one 0 to 1 scale'], answer: 0, why: 'PCA creates new combined features (components) that keep most of the variation with fewer dimensions.', hints: [null, 'Selection keeps some of the original columns and drops the rest. Here a new column was made from all three.', 'Nothing was wrong with the three columns. They were merged, not corrected.', 'Scaling changes the size of the numbers, not how many columns there are.'] },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Explain the curse of dimensionality to a friend using an analogy of your own (not the corridor one!).' }
]);

/* ===================== A4.3 Machine learning approaches (HL) ===================== */
CASE('A4.3.1', [
  story(`<p>Mira’s cousin runs a bubble tea shop and wonders: “If tomorrow is 34 °C, how many cups will I sell?” Mira plots past days: hotter days, more cups. Bit draws a straight line through the dots. “That line is a model. Let’s make it the <em>best</em> line.”</p>`),
  `<p><span class="keyterm">Linear regression</span> models the relationship between an <b>independent (predictor) variable</b> x and a <b>dependent (response) variable</b> y with a straight line <b>y = mx + c</b> (often written y = β₀ + β₁x), chosen to minimize the squared errors between predictions and actual values. It predicts <b>continuous</b> outcomes.</p>`,
  terms([['Slope (m, β₁)', 'How much y changes for each one-unit increase in x. Positive = rising, negative = falling.'], ['Intercept (c, β₀)', 'The predicted y when x = 0 (sometimes not meaningful in real life).'], ['Residual', 'Actual y minus predicted y for a point.'], ['R² (coefficient of determination)', 'Proportion of the variation in y explained by the model, from 0 to 1. Closer to 1 = better fit.'], ['MSE (mean squared error)', 'Average of the squared residuals. Smaller = better fit.']]),
  { w: 'regress', id: 's1', title: 'Regression lab', q: 'Click to add points, drag them around, and watch the best-fit line, slope, intercept and R² update. Try to make R² close to 1, then add one wild outlier.', xl: 'temperature (×4 °C)', yl: 'cups sold (×20)' },
  { w: 'fill', id: 'f1', title: 'Predict!', q: 'A model for the shop is <code>cups = 12 × temperature − 150</code>. Answer the questions.', blanks: [['Cups predicted at 30 °C', '210', 'numeric'], ['The slope (cups per extra degree)', '12', 'numeric'], ['The intercept', '-150', 'numeric']], why: '12 × 30 − 150 = 210. The intercept −150 (negative cups at 0 °C) shows that intercepts can be meaningless outside the data range.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Would you trust this model to predict sales at 45 °C? Why is predicting outside your data (extrapolation) risky?' }
]);

CASE('A4.3.2', [
  story(`<p>Mira’s music app has just dropped a lullaby into her running playlist. Again. “Right,” she says, lacing up her shoes, “I’m building my own sorter.” Each song has a few numbers attached: how fast the beat is, how loud it is. The job: decide whether a new song is <b>Chill</b> or <b>Workout</b>. Bit suggests two detectives. <b>K-NN</b> asks, “who are your nearest neighbours?” A <b>decision tree</b> plays twenty questions.</p>`),
  `<p><span class="keyterm">Classification</span> is supervised learning that predicts a <b>discrete category</b>: one label out of a limited, fixed set, such as “chill / workout” or “spam / not spam”. (Compare regression, which predicts a number on a continuous scale.)</p>`,
  panels([
    ['📍 K-Nearest Neighbours (K-NN)', '<ol><li>Choose K (say 3)</li><li>Measure the <b>distance</b> from the new item to every example you already know</li><li>Pick the K closest: the nearest neighbours</li><li>They vote, and the majority label wins</li></ol><p>K-NN is a <b>lazy learner</b>. It never builds a model or a rulebook. It simply remembers every example and compares (that’s <b>instance-based</b> learning). It also assumes nothing about the shape of the data (<b>non-parametric</b>), so it copes with any number of classes. The price: it’s slow on big data, because every prediction measures every distance, and it’s easily fooled when one feature has much bigger numbers than another.</p>'],
    ['🌳 Decision trees', '<p>A flowchart of questions about the features (“beat speed above 6?”). The first question sits at the <b>root</b>, each answer leads down a <b>branch</b>, and every <b>leaf</b> gives a label.</p><p>To build one, pick the question that splits the examples into the <em>purest</em> groups (measured with Gini impurity or entropy), then do the same again inside each group, and again, until the groups are pure or the questions run out. Trees are easy to read and explain, handle numbers and categories alike, and need no scaling. Let one grow too deep, though, and it starts memorizing quirks, so we <b>prune</b> it back.</p>']
  ]),
  { w: 'knn', id: 's1', title: 'K-NN playground', q: 'Click to place a mystery song. Change K and watch the vote. Can you find a spot where K = 1 and K = 5 disagree?', labels: ['🎧 Chill', '🏃 Workout'], xl: 'beat speed', yl: 'loudness' },
  `<p>Mira scores six songs she knows for beat speed and loudness, each from 1 to 10, and labels them. Then a new song arrives.</p>`,
  table(['Song', 'Beat', 'Loud', 'Label', 'Distance'], [
    ['S1', '2', '3', 'Chill', '4.24'],
    ['S2', '2', '2', 'Chill', '?'],
    ['S3', '4', '6', 'Chill', '?'],
    ['S4', '7', '9', 'Workout', '3.61'],
    ['S5', '8', '5', 'Workout', '3.16'],
    ['S6', '9', '8', 'Workout', '4.47'],
    ['<b>New</b>', '<b>5</b>', '<b>6</b>', '?', '']
  ]),
  { w: 'fill', id: 'f2', title: 'Be the algorithm', q: 'Distance between two songs = √((difference in beat speed)² + (difference in loudness)²). Finish the table above, then let the neighbours vote.', blanks: [
    ['Distance from the new song to S3', ['1', '1.0', '1.00']],
    ['Distance from the new song to S2', ['5', '5.0', '5.00']],
    ['With K = 1, the label is…', 'chill'],
    ['With K = 3, the label is…', 'workout']],
    hint: 'S3: √(1² + 0²). S2: √(3² + 4²). Then list all six distances from smallest to largest and take the first K.',
    why: 'S3 is the single nearest (distance 1), so K = 1 says Chill. But the three nearest are S3, S5 and S4: one Chill against two Workouts, so K = 3 says Workout. Same data, different K, different answer. That’s why K has to be chosen with care.' },
  { w: 'code', id: 'c1', title: 'Code the vote', q: 'This program already measures the distances and finds the three nearest songs. Run it and look at who the neighbours are.',
    py: `import math

songs = [  # (beat speed, loudness, label)
    (2, 3, "Chill"), (2, 2, "Chill"), (4, 6, "Chill"),
    (7, 9, "Workout"), (8, 5, "Workout"), (9, 8, "Workout"),
]
new_song = (5, 6)

def distance(a, b):
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)

# sort the songs we know: nearest to the new song first
neighbours = sorted(songs, key=lambda s: distance(new_song, s))

k = 3
nearest = neighbours[:k]
print("Nearest:", " ".join(s[2] for s in nearest))

# Mission: count the votes, then print the winner like this:
# K=3 says: Workout
`,
    java: JA(`    static double distance(double[] a, double[] b) {
        return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2));
    }

    public static void main(String[] args) {
        double[][] songs = { {2, 3}, {2, 2}, {4, 6}, {7, 9}, {8, 5}, {9, 8} };   // beat speed, loudness
        String[] labels = { "Chill", "Chill", "Chill", "Workout", "Workout", "Workout" };
        double[] newSong = { 5, 6 };

        // sort the song numbers: nearest to the new song first
        Integer[] order = { 0, 1, 2, 3, 4, 5 };
        java.util.Arrays.sort(order, (x, y) -> Double.compare(distance(newSong, songs[x]), distance(newSong, songs[y])));

        int k = 3;
        String nearest = "";
        for (int i = 0; i < k; i++) {
            nearest += labels[order[i]] + " ";
        }
        System.out.println("Nearest: " + nearest.trim());

        // Mission: count the votes, then print the winner like this:
        // K=3 says: Workout
    }`), expect: 'K=3 says: Workout',
    goal: 'Make the three nearest neighbours vote. Count how many say Chill and how many say Workout, then print the winner in the form <code>K=3 says: Workout</code>. Don’t just print the answer: let the counts decide!',
    hint: 'Keep two counters. Loop over the nearest songs, add 1 to the matching counter, then compare the two with an <code>if</code>.',
    learn: 'You’ve just written the whole of K-NN: measure, sort, take K, vote. Now try k = 1 and k = 5. Does your code still pick the right winner each time? (Odd values of K avoid ties when there are two classes.)' },
  clue('Neighbours who recommend', `<p>K-NN is the idea behind <b>collaborative filtering</b>, the “you might also like” trick. Two flavours:</p><ul><li><b>User-based:</b> find the K people whose ratings look most like yours, then suggest what <em>they</em> loved and you haven’t tried. “Listeners like you also play…”</li><li><b>Item-based:</b> find the items most similar to ones you already like, judged by who else rated them highly. “Because you played this song…”</li></ul><p>Either way the recipe is the same: collect ratings, clean them, measure similarity, pick the nearest neighbours, recommend.</p>`),
  { w: 'quiz', id: 'q1', title: 'Which flavour?', q: 'A bookshop site says: “Readers whose shelves look like yours also enjoyed these three books.” Which approach is it using?', options: ['User-based collaborative filtering', 'Item-based collaborative filtering', 'A decision tree', 'Linear regression'], answer: 0,
    hints: [null, 'Item-based starts from one particular book you liked. What is being compared here: books, or readers?', 'A tree would ask you a chain of questions. This looked for people similar to you.', 'Regression predicts a number. This is finding lookalike readers.'],
    why: 'It looked for your nearest neighbours among the other readers, then borrowed their favourites. That’s user-based filtering.' },
  fig(`<svg viewBox="0 0 640 260" role="img" aria-label="Decision tree that sorts songs into study, chill, dance and workout playlists">
  <g font-size="14" text-anchor="middle">
  <rect x="230" y="10" width="180" height="44" rx="12" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="2"/><text x="320" y="37" font-weight="800">Beat speed &gt; 6?</text>
  <line x1="280" y1="54" x2="150" y2="110" stroke="#9B5DE5" stroke-width="2"/><line x1="360" y1="54" x2="490" y2="110" stroke="#9B5DE5" stroke-width="2"/>
  <text x="200" y="78">no</text><text x="440" y="78">yes</text>
  <rect x="60" y="110" width="180" height="44" rx="12" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="2"/><text x="150" y="137" font-weight="800">Has vocals?</text>
  <rect x="400" y="110" width="180" height="44" rx="12" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="2"/><text x="490" y="137" font-weight="800">Loudness &gt; 7?</text>
  <line x1="110" y1="154" x2="70" y2="200" stroke="#9B5DE5" stroke-width="2"/><line x1="190" y1="154" x2="230" y2="200" stroke="#9B5DE5" stroke-width="2"/>
  <line x1="450" y1="154" x2="410" y2="200" stroke="#9B5DE5" stroke-width="2"/><line x1="530" y1="154" x2="570" y2="200" stroke="#9B5DE5" stroke-width="2"/>
  <text x="70" y="225" font-size="22">📚</text><text x="70" y="248">study</text><text x="230" y="225" font-size="22">🛋️</text><text x="230" y="248">chill</text>
  <text x="410" y="225" font-size="22">💃</text><text x="410" y="248">dance</text><text x="570" y="225" font-size="22">🏃</text><text x="570" y="248">workout</text>
  <text x="85" y="185" font-size="12">no</text><text x="220" y="185" font-size="12">yes</text><text x="425" y="185" font-size="12">no</text><text x="560" y="185" font-size="12">yes</text></g></svg>`, 'Mira’s playlist tree. Start at the root, answer each question, and follow the branch until you land on a leaf.'),
  { w: 'fill', id: 'f1', title: 'Follow the tree', q: 'Use the tree above to file each song into a playlist.', blanks: [['Beat speed 3, no vocals, loudness 2', 'study'], ['Beat speed 9, vocals, loudness 9', 'workout'], ['Beat speed 7, vocals, loudness 5', 'dance'], ['Beat speed 4, vocals, loudness 8', 'chill']],
    hint: 'Always start at the top. The second question you meet depends on which branch you took.',
    why: 'Notice the last one: it’s loud, but the tree never asks about loudness on the slow branch. A tree only uses the questions on the path it takes.' },
  world(`<p><b>Trees in the clinic.</b> A nurse on a late-night health hotline can follow a decision tree built from thousands of past cases: fever above 38.5? Trouble breathing? Rash? Each answer leads to the next question, and the leaf says “home care”, “see a doctor tomorrow” or “go to emergency now”. Clinics like trees because every step can be <b>explained</b> to the patient, the answer comes <b>fast</b>, they can avoid <b>unnecessary tests</b>, and every caller gets the <b>same careful questions</b> whoever picks up the phone.</p>`),
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'A doctor must explain a diagnosis to a patient. Would you prefer a decision tree or a K-NN model, and why?' }
]);

CASE('A4.3.3', [
  story(`<p>A hospital tests an AI that screens X-rays for a rare disease. It boasts “99% accuracy!” Mira digs in: only 1% of patients have the disease, so a model that always says “healthy” would also score 99%. Bit gasps: “Accuracy can lie. We need better magnifying glasses.”</p>`),
  terms([
    ['Accuracy', '(TP + TN) / total. Proportion of all predictions that were correct.'],
    ['Precision', 'TP / (TP + FP). Of the items predicted positive, how many really were?'],
    ['Recall (sensitivity)', 'TP / (TP + FN). Of the actual positives, how many did we catch?'],
    ['F1 score', '2 × precision × recall / (precision + recall). Balances the two. The same thing in counts: 2TP / (2TP + FP + FN), which still works when the model flags nobody.']]),
  { w: 'metrics', id: 's1', title: 'Confusion matrix lab', q: 'Here are 1,000 patients, and only 10 are sick. Move patients between the boxes. Now set TP and FP to 0: how can a model miss every sick patient and still be 99% accurate? Which metric matters most for a disease screen?', pos: 'sick', neg: 'healthy', noun: 'patients', start: { TP: 5, FP: 5, FN: 5, TN: 985 } },
  { w: 'fill', id: 'f1', title: 'Score the spam filter', q: 'A club’s inbox gets 300 emails. The filter flags 60 as spam, and 45 of those really are spam. In total, 50 of the 300 emails were spam. Work out each score as a decimal.', blanks: [
    ['Precision', ['0.75', '.75']],
    ['Recall', ['0.9', '.9', '0.90']],
    ['How many spam emails slipped through? (false negatives)', '5', 'numeric'],
    ['How many good emails were wrongly flagged? (false positives)', '15', 'numeric']],
    hint: 'True positives = 45. Precision divides by everything the filter flagged. Recall divides by everything that really was spam.',
    why: 'Precision = 45 / 60 = 0.75 (of what it flagged, how much was right). Recall = 45 / 50 = 0.9 (of the real spam, how much it caught). They share a top line and differ only in the bottom one.' },
  { w: 'bins', id: 'b1', title: 'Which metric matters most?', bins: ['Precision', 'Recall'], items: [
    ['Cancer screening: missing a case is dangerous', 1, 'A missed case (false negative) is the costly mistake, so catch as many real cases as possible.'],
    ['Spam filter: an important email wrongly sent to spam is costly', 0, 'A false alarm (false positive) is the costly mistake, so be sure before flagging.'],
    ['Airport security: must catch every threat', 1, 'Better a few extra bag checks than one threat missed.'],
    ['Recommending a costly treatment only when sure', 0, 'A wrong “yes” means needless cost and risk, so positives must be trustworthy.']],
    why: 'Ask which mistake hurts more. If missing a real case is worse, chase recall. If a false alarm is worse, chase precision. If both matter, look at F1.' },
  { w: 'code', id: 'c1', title: 'Build a model report card', q: 'A screening model was tested on 1,000 patients. This program works out its accuracy. Run it. Impressive… or is it?',
    py: `tp = 30    # sick, and the model said sick
fp = 10    # healthy, but the model said sick
fn = 20    # sick, but the model said healthy
tn = 940   # healthy, and the model said healthy

accuracy = (tp + tn) / (tp + tn + fp + fn)
print("Accuracy:", round(accuracy, 2))

# Mission: add precision, recall and F1, each rounded to 2 decimal places
`,
    java: JA(`    public static void main(String[] args) {
        double tp = 30;    // sick, and the model said sick
        double fp = 10;    // healthy, but the model said sick
        double fn = 20;    // sick, but the model said healthy
        double tn = 940;   // healthy, and the model said healthy

        double accuracy = (tp + tn) / (tp + tn + fp + fn);
        System.out.println("Accuracy: " + Math.round(accuracy * 100) / 100.0);

        // Mission: add precision, recall and F1, each rounded to 2 decimal places
    }`), expect: ['Precision: 0.75', 'Recall: 0.6', 'F1: 0.67'],
    goal: 'Add three more lines to the report: <code>Precision: 0.75</code>, <code>Recall: 0.6</code> and <code>F1: 0.67</code>. Calculate them from tp, fp and fn. Don’t type the numbers in!',
    hint: 'precision = tp / (tp + fp). recall = tp / (tp + fn). F1 = 2 × precision × recall / (precision + recall). Round each the same way the accuracy line does.',
    learn: 'Accuracy says 0.97, yet recall is only 0.6: the model misses 4 in every 10 sick patients. That’s the trap from Mira’s case, and now you have a program that exposes it. Change fn to 2 and watch recall and F1 jump.' },
  clue('Tuning the knobs', `<p><b>Hyperparameters</b> are settings chosen <em>before</em> training, not learned from data: K in K-NN, maximum depth of a tree, learning rate, number of layers. <b>Hyperparameter tuning</b> tries different values (e.g. grid search, random search, cross-validation) to get the best performance on <em>unseen</em> validation data. Pick K too small and K-NN gets jumpy; let a tree grow too deep and it memorizes. Tuning is how you find the sweet spot between the two troubles below.</p>`),
  panels([
    ['😵 Overfitting', 'The model learns the training data too well, including noise. Very high training accuracy, poor on new data. (Like memorizing past papers word for word.) Fixes: more data, simpler model, fewer features, regularization, early stopping.'],
    ['😴 Underfitting', 'The model is too simple to capture the pattern. Poor on training and new data. (Like only reading the chapter titles.) Fixes: more complex model, better features, more training.']
  ]),
  { w: 'quiz', id: 'q1', title: 'Diagnose the model', q: 'A decision tree scores 100% on training data and 62% on test data. What is happening and what might help?', options: ['Overfitting: limit the depth of the tree', 'Underfitting: let the tree grow deeper', 'Overfitting: let the tree grow deeper still', 'Well trained: the 100% shows it has learned'], answer: 0, why: 'A huge gap between training and test performance is the classic sign of overfitting. Limiting max depth (a hyperparameter) simplifies the tree.', hints: [null, 'An underfitting model does badly even on its training data. This one scored 100% there.', 'Right diagnosis, wrong cure. A deeper tree can memorize even more of the training data.', 'It’s perfect only on questions it has already seen. What happens with new ones?'] },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'When have you “overfitted” in your own studying (memorized answers without understanding)? How did you notice?' }
]);

CASE('A4.3.4', [
  story(`<p>A bookstore has 50,000 customers and no idea who they are. Nobody has labelled them “students” or “parents” or “collectors”. Mira lets the data speak: group people by what and how they buy. Bit calls it <b>clustering</b>: “It’s like sorting a pile of mystery socks into pairs without knowing the patterns in advance.”</p>`),
  `<p><span class="keyterm">Clustering</span> is unsupervised learning that groups data points so that points in the same cluster are more similar to each other than to points in other clusters.</p>`,
  { w: 'kmeans', id: 's1', title: 'K-means lab', q: 'Place points (or use the sample), choose K, then <b>step</b> through: assign each point to the nearest centroid, move each centroid to the mean of its points, repeat until nothing changes.', xl: 'books per month', yl: 'average price' },
  { w: 'cards', id: 'c1', title: 'Other clustering techniques', cards: [
    ['🌳 Hierarchical clustering', 'Builds a tree of clusters (a <b>dendrogram</b>) by repeatedly merging the closest clusters (or splitting). Cut the tree at any level to choose how many clusters.'],
    ['🌫️ DBSCAN (density-based)', 'Groups points packed closely together and marks lonely points in sparse areas as <b>noise</b>. Finds odd-shaped clusters, no K needed.'],
    ['⛰️ Mean shift', 'Each point “climbs” towards the densest nearby area; points reaching the same peak form a cluster. Finds the number of clusters automatically.']] },
  { w: 'match', id: 'm1', title: 'Clustering in business', pairs: [['Splitting customers into groups like “bargain hunters” and “premium buyers”', 'Market segmentation'], ['Sending each group different recommendations and offers', 'Personalized marketing'], ['Setting discounts for price-sensitive clusters', 'Pricing strategy']], why: 'First find the groups, then treat each group in the way that suits it. The clustering only pays off when someone acts on it.' },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Clustering might label a group of customers “low value”. How could this affect how they’re treated? Is that fair?' }
]);

CASE('A4.3.5', [
  story(`<p>The school canteen notices queues for milo and kaya toast always seem to come together. Mira wants proof: “If someone buys toast, how likely are they to buy milo too?” Bit pulls out receipts: “Let’s mine some rules.”</p>`),
  `<p><span class="keyterm">Association rule mining</span> finds “if A then B” relationships (A → B) in large transaction data sets.</p>`,
  terms([['Support', 'How often the itemset appears: (transactions containing A and B) / (all transactions).'], ['Confidence', 'How often B is bought when A is: support(A ∪ B) / support(A).'], ['Lift', 'confidence(A → B) / support(B). Lift > 1 means A and B occur together more than by chance.']]),
  { w: 'order', id: 'o1', title: 'The Apriori algorithm, step by step', items: ['Prepare the data as a list of transactions', 'Set minimum support and minimum confidence thresholds', 'Count single items and keep frequent ones (support ≥ minimum)', 'Combine frequent items into larger candidate itemsets', 'Keep only frequent larger itemsets (any itemset containing an infrequent subset is pruned: the Apriori property)', 'Generate rules from frequent itemsets and keep those with enough confidence'], why: 'The clever bit is the pruning: if an item is rare by itself, every bigger set containing it must be rare too, so Apriori never bothers counting those.' },
  { w: 'apriori', id: 's1', title: 'Canteen receipts lab', q: 'Explore rules from these canteen receipts. Change the thresholds and find a rule with lift above 1.', baskets: [['toast', 'milo', 'egg'], ['toast', 'milo'], ['noodles', 'milo'], ['toast', 'egg'], ['toast', 'milo', 'egg'], ['noodles', 'iced tea'], ['toast', 'milo'], ['noodles', 'egg', 'iced tea'], ['milo'], ['toast', 'milo', 'noodles']] },
  { w: 'fill', id: 'f1', title: 'Calculate by hand', q: 'In 10 transactions, toast appears in 6, milo in 7, and toast with milo in 5.', blanks: [['Support(toast → milo) as a decimal', ['0.5', '.5']], ['Confidence(toast → milo) to 2 d.p.', ['0.83', '.83']], ['Lift to 2 d.p.', '1.19', 'text', { '1.2': 'Your lift is right to one decimal place. Give it to two.', '1.20': 'Work out the lift again without rounding along the way: (5/6) ÷ (7/10).' }]], why: 'Support = 5/10 = 0.5. Confidence = 5/6 ≈ 0.83. Lift = (5/6) ÷ (7/10) = 25/21 ≈ 1.19. That is more than 1, so in these ten receipts toast and milo turn up together more often than if they had nothing to do with each other. Ten receipts are too few to say it is true for the whole school.' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Association does not mean causation. Toast and milo might both be popular at breakfast time. What hidden factor could explain a rule you found?' }
]);

CASE('A4.3.6', [
  story(`<p>Bit wants to learn to cross a maze to reach a battery. Nobody gives it a map. It wanders, bumps into walls (−1), finds the battery (+10), and slowly gets smarter. Mira cheers from the side: “You’re learning by experience, just like me!”</p>`),
  terms([['Agent', 'The learner/decision-maker (Bit).'], ['Environment', 'The world the agent acts in (the maze).'], ['State', 'The current situation (Bit’s square).'], ['Action', 'A choice the agent can make (up, down, left, right).'], ['Reward', 'Feedback after an action: positive or negative.'], ['Policy', 'The agent’s strategy: which action to take in each state.'], ['Cumulative reward', 'The total reward over time, which the agent tries to maximize.']]),
  { w: 'qlearn', id: 's1', title: 'Teach Bit the maze', q: 'Train the agent episode by episode. Watch the values spread backwards from the goal. Then raise and lower the exploration rate (ε): what changes?' },
  clue('Explore or exploit?', `<p><b>Exploration:</b> trying new actions to discover better rewards (maybe there’s a shortcut!). <b>Exploitation:</b> using the best action known so far. Too much exploring wastes time; too much exploiting can get stuck with a mediocre strategy. </p><p>Three well-known ways to strike the balance:</p><ul><li><b>Epsilon-greedy (ε-greedy):</b> usually take the best-known action, but with a small probability ε try a random one. ε often shrinks as the agent grows more confident.</li><li><b>Upper confidence bound (UCB):</b> favour actions that <em>might</em> be great because they’ve hardly been tried. Optimism about the unknown.</li><li><b>Thompson sampling:</b> keep a rough belief about how good each action is, draw a random guess from each belief, and take the action whose guess comes out highest.</li></ul><p>The loop is always the same: act, observe the new state and the reward, update the policy, repeat. Early on the agent is clueless and mostly explores. After enough rounds (often hundreds of thousands) its policy settles down and stops changing much. That settling is called <b>convergence</b>.</p>`),
  world(`<p><b>The junction that learned.</b> A city tests a smart traffic light. It watches the queues on each road, chooses which side gets green, and counts how long cars waited. Short waits are its reward. After weeks of trying things at 3 am when nobody minds, it has discovered timings no engineer wrote down. Robot vacuums, delivery drones, game-playing AIs and trading bots all learn this way too.</p>`),
  { w: 'match', id: 'm1', title: 'Spot the parts', q: 'Match each piece of the smart traffic light story to its reinforcement learning name.', pairs: [
    ['The traffic light controller', 'Agent'],
    ['The junction, the roads and the cars', 'Environment'],
    ['How long the queue is on each road right now', 'State'],
    ['Giving the north–south road a green light', 'Action'],
    ['Fewer minutes of waiting, added up over the whole day', 'Cumulative reward'],
    ['“When the east queue is longest, give east the green”', 'Policy']],
    why: 'Every reinforcement learning story has these same six parts. Find them and you understand the system.' },
  { w: 'bins', id: 'b1', title: 'Exploring or exploiting?', bins: ['Exploration', 'Exploitation'], items: [
    ['Ordering your usual favourite at the hawker centre', 1, 'You’re cashing in on what you already know is good.'],
    ['Trying a stall you’ve never been to', 0, 'A gamble that buys you new information.'],
    ['A game AI testing an untried jump', 0, 'It might fail, but the AI learns what that jump does.'],
    ['A game AI repeating the route that scored highest', 1, 'It’s using its best-known strategy to collect reward.'],
    ['A music app slipping one unfamiliar artist into your daily mix', 0, 'It’s testing whether your taste is wider than it thought.']],
    why: 'Explore too little and you never find anything better. Explore too much and you never enjoy what you’ve found. Good agents do mostly one, with a dash of the other.' },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'How do you balance exploration and exploitation in your own learning (e.g. trying new study methods vs sticking with what works)?' }
]);

CASE('A4.3.7', [
  story(`<p>A delivery rider must visit 8 places across Singapore and return home. There are over 20,000 possible routes. Instead of checking them all, Mira breeds routes like a gardener breeds flowers: keep the best, mix them, add a little mutation. “Survival of the fittest… route!”</p>`),
  `<p>A <span class="keyterm">genetic algorithm (GA)</span> is an optimization technique inspired by natural evolution. It evolves a <b>population</b> of candidate solutions over many <b>generations</b>.</p>`,
  { w: 'order', id: 'o1', title: 'The GA life cycle', items: ['Initialize: create a random population of candidate solutions', 'Evaluate: measure each one’s fitness (e.g. shorter route = fitter)', 'Select: choose fitter individuals as parents', 'Crossover: combine parts of two parents to make children', 'Mutate: make small random changes (e.g. swap two cities) to keep diversity', 'Repeat with the new generation until good enough or time runs out'], why: 'Evaluate, select, cross over, mutate: one turn of that loop is one generation. Evolution is just the loop running many times.' },
  { w: 'ga', id: 's1', title: 'Evolve a delivery route', q: 'Run the evolution and watch the best route improve over generations. Increase the mutation rate: does it help or hurt?' },
  clue('Under the bonnet', `<ul><li><b>Encoding:</b> each candidate must be written as a “chromosome”. For a route, that’s simply the order of the stops: [3, 1, 4, 2, 5].</li><li><b>Fitness function:</b> one number saying how good a candidate is. For routes, shorter is fitter, so a 20 km route might score 1/20.</li><li><b>Selection:</b> fitter candidates are more likely to become parents. In <b>roulette wheel</b> selection, each gets a slice of the wheel in proportion to its fitness. In <b>tournament</b> selection, a few are picked at random and the best of them wins.</li><li><b>Crossover:</b> a child takes part of its route from one parent and the rest from the other, done carefully so no stop is visited twice.</li><li><b>Mutation:</b> now and then, swap two stops at random. It keeps the population varied, so the search doesn’t get stuck on a so-so answer.</li><li><b>Replacement:</b> the new children push out the weakest of the old generation.</li><li><b>Termination:</b> stop after a set number of generations, when time runs out, or when the best route is good enough.</li></ul>`),
  { w: 'quiz', id: 'q1', title: 'Stuck in a rut', q: 'After 40 generations, every route in Mira’s population looks nearly identical, and the best one hasn’t improved for ages. It’s decent, but she suspects a better route exists. What should she try?', options: ['Raise the mutation rate a little', 'Turn mutation off completely', 'Shrink the population to two routes', 'Stop evaluating fitness'], answer: 0,
    hints: [null, 'With no mutation, children can only reshuffle what the parents already have. Where would a new idea come from?', 'Fewer routes means even less variety to work with.', 'Without fitness scores, selection has nothing to go on. It would be choosing blindfolded.'],
    why: 'When everyone looks alike, crossover has nothing new to mix. A bit more mutation injects fresh variety and can knock the search out of its rut.' },
  { w: 'match', id: 'm1', title: 'GAs in the real world', pairs: [['Finding the shortest route through many cities', 'Travelling salesperson / route planning'], ['Positioning turbines to capture the most wind', 'Wind farm layout'], ['Arranging exam timetables with no clashes', 'Scheduling'], ['Evolving an antenna shape for a satellite', 'Engineering design']], why: 'What these share: an astronomical number of possible answers, and a clear way to score any one of them. That’s when a GA earns its keep.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'GAs improve by keeping good ideas and mixing in random changes. How is that like how you improve a project over several drafts?' }
]);

CASE('A4.3.8', [
  story(`<p>Mira learns that the brain has about 86 billion neurons, each a tiny decision-maker that fires when its inputs are strong enough. Computer scientists borrowed the idea. Bit builds the simplest one: a single <b>perceptron</b> that decides whether Mira should go to the beach.</p>`),
  `<p>An <span class="keyterm">artificial neural network (ANN)</span> is made of connected nodes (neurons) in layers: an <b>input layer</b>, one or more <b>hidden layers</b>, and an <b>output layer</b>. Each connection has a <b>weight</b>; each node sums its weighted inputs plus a <b>bias</b>, then applies an <b>activation function</b>.</p>`,
  fig(`<svg viewBox="0 0 640 250" role="img" aria-label="Multi-layer perceptron with 3 inputs, 4 hidden nodes and 2 outputs">
  ${(() => { const L = [[3, 90], [4, 320], [2, 550]]; let s = ''; const ys = n => Array.from({ length: n }, (_, i) => 125 + (i - (n - 1) / 2) * 55);
    for (let l = 0; l < 2; l++) ys(L[l][0]).forEach(y1 => ys(L[l + 1][0]).forEach(y2 => { s += `<line x1="${L[l][1]}" y1="${y1}" x2="${L[l + 1][1]}" y2="${y2}" stroke="#c9b6f0" stroke-width="2"/>`; }));
    const cols = ['#3A9BFF', '#9B5DE5', '#22C55E']; L.forEach(([n, x], i) => ys(n).forEach(y => { s += `<circle cx="${x}" cy="${y}" r="20" fill="${cols[i]}"/>`; }));
    s += `<text x="90" y="240" text-anchor="middle" font-weight="800">Input layer</text><text x="320" y="240" text-anchor="middle" font-weight="800">Hidden layer</text><text x="550" y="240" text-anchor="middle" font-weight="800">Output layer</text>`; return s; })()}
  </svg>`, 'A multi-layer perceptron (MLP). Each line is a weighted connection; learning means adjusting the weights.'),
  { w: 'perceptron', id: 's1', title: 'Build a perceptron', q: 'Adjust the weights and the bias (threshold) so the perceptron gives the right answer for every row. Then press <b>Train</b> to let it learn the weights itself.' },
  clue('How networks learn', `<p>Training feeds examples forward, compares the output with the correct answer using a <b>loss function</b>, then uses <b>backpropagation</b> to nudge every weight slightly in the direction that reduces the error (gradient descent). How big each nudge is depends on the <b>learning rate</b>. One full pass through all the training examples is called an <b>epoch</b>, and training usually takes many epochs before the error stops shrinking. A single perceptron can only separate data with a straight line; multiple hidden layers let networks model complex, non-linear patterns (like recognizing handwriting).</p>`),
  table(['Activation function', 'What it does to the sum', 'Where you’ll meet it'], [
    ['Step', 'Outputs 1 if the sum is above a threshold, otherwise 0', 'The classic perceptron'],
    ['ReLU', 'Keeps positive sums as they are and turns negative ones into 0', 'Hidden layers: simple and fast'],
    ['Sigmoid', 'Squashes any sum into a value between 0 and 1', 'Output layers that give a probability'],
    ['Tanh', 'Squashes any sum into a value between −1 and 1', 'Hidden layers, when values centred on zero help']
  ]),
  { w: 'fill', id: 'f1', title: 'Be the neuron', q: 'Forward propagation by hand. Two inputs arrive: x₁ = 2 and x₂ = 3. Each neuron works out (w₁ × x₁) + (w₂ × x₂) + bias, then applies ReLU.<br><b>Neuron A:</b> weights 0.5 and −1, bias 1.<br><b>Neuron B:</b> weights 1 and 0.5, bias −0.5.', blanks: [
    ['Neuron A: sum plus bias', ['-1', '−1', '-1.0']],
    ['Neuron A: output after ReLU', ['0', '0.0']],
    ['Neuron B: sum plus bias', ['3', '3.0']],
    ['Neuron B: output after ReLU', ['3', '3.0']]],
    hint: 'A: (0.5 × 2) + (−1 × 3) + 1. B: (1 × 2) + (0.5 × 3) − 0.5. ReLU turns anything negative into 0 and leaves the rest alone.',
    why: 'A: 1 − 3 + 1 = −1, and ReLU flattens that to 0, so A stays silent. B: 2 + 1.5 − 0.5 = 3, which passes straight through. Do this for every neuron in every layer and you have forward propagation.' },
  { w: 'match', id: 'm1', title: 'Network parts', pairs: [['Receives the raw features (e.g. pixel values)', 'Input layer'], ['Learns intermediate patterns', 'Hidden layer'], ['Produces the prediction', 'Output layer'], ['Strength of a connection, adjusted in training', 'Weight'], ['Decides how strongly a node “fires”', 'Activation function']], why: 'Layers carry the signal forward, weights decide how much each connection counts, and the activation function decides how strongly each neuron fires.' },
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'In what ways is an artificial neural network like a brain, and in what ways is it very different?' }
]);

CASE('A4.3.9', [
  story(`<p>Mira’s photo app can find “cat” pictures even when the cat is upside down in a laundry basket. How? Bit slides a tiny 3×3 magnifying glass across a picture, looking for edges, then shapes, then ears and whiskers. “That’s a <b>convolutional neural network</b>: it learns what to look for, layer by layer.”</p>`),
  `<p>A <span class="keyterm">convolutional neural network (CNN)</span> is a neural network designed for grid data such as images. It learns a <b>hierarchy of features</b>: early layers detect edges, middle layers detect textures and shapes, deeper layers detect whole objects.</p>`,
  { w: 'cards', id: 'c1', title: 'CNN architecture', cards: [
    ['🖼️ Input layer', 'The image as a grid of pixel values (e.g. 28×28×1 for greyscale, ×3 for RGB).'],
    ['🔍 Convolutional layers', 'Small filters (kernels) slide across the image, multiplying and summing, producing <b>feature maps</b> that light up where a pattern appears.'],
    ['⚡ Activation (e.g. ReLU)', 'Adds non-linearity: negative values become 0, so the network can learn complex patterns.'],
    ['🧩 Pooling layers', 'Shrink feature maps (e.g. max pooling keeps the biggest value in each 2×2 block), reducing computation and making detection robust to small shifts.'],
    ['🔗 Fully connected layers', 'Combine all detected features to make the final decision.'],
    ['🎯 Output layer', 'Gives probabilities for each class (often using softmax): cat 0.92, dog 0.07…']] },
  { w: 'conv', id: 's1', title: 'Convolution lab', q: 'Pick a filter and slide it over the image. Which filter finds vertical edges? Which blurs?' },
  table(['Design factor', 'Effect'], [['Number of layers', 'More layers learn more complex features but need more data and computation, and risk overfitting'], ['Kernel size', 'Small kernels (3×3) catch fine detail; larger ones capture broader patterns'], ['Stride', 'How far the filter moves each step; larger stride = smaller output, less detail'], ['Activation function', 'ReLU is fast and common; sigmoid/tanh can slow learning in deep networks; softmax for multi-class output'], ['Loss function', 'Measures error to guide learning, e.g. cross-entropy for classification']]),
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'CNNs learn from millions of labelled photos. What could go wrong if almost all the training faces came from one ethnic group?' }
]);

CASE('A4.3.10', [
  story(`<p>For the school science fair, three teams predict which plants will survive a heatwave. Team A uses linear regression, Team B a decision tree, Team C a neural network. Each gets a different result. Mira is the judge: “There’s no single best model. There’s the best model <em>for this problem and this data</em>.”</p>`),
  table(['Consider…', 'Questions to ask'], [
    ['Type of problem', 'Predict a number (regression)? A category (classification)? Find groups (clustering)? Make decisions (reinforcement)?'],
    ['Data size and quality', 'Small data → simpler models; huge data → deep learning may shine'],
    ['Data characteristics', 'Linear or complex relationships? Many features? Images, text, tables? Noise and outliers?'],
    ['Interpretability', 'Must humans understand the decision (medicine, loans)? Trees and regression are easier to explain than deep networks'],
    ['Performance', 'Accuracy, precision, recall, F1 on validation data; avoid over- and underfitting'],
    ['Resources', 'Training time, hardware, energy, cost, speed of predictions']
  ]),
  { w: 'bins', id: 'b1', title: 'Pick a sensible model', bins: ['Linear regression', 'Decision tree', 'CNN', 'K-means', 'Reinforcement learning'], items: [
    ['Predict electricity use from temperature', 0, 'One number predicted from another, with a roughly straight-line link.'],
    ['Approve loans with reasons the customer can understand', 1, 'A tree’s path of questions can be read out as the explanation.'],
    ['Detect road signs in dashcam video', 2, 'Images are what convolutional networks were designed for.'],
    ['Find natural groups of music listeners', 3, 'No labels, just “find the groups”: a clustering job.'],
    ['Teach a robot arm to stack blocks', 4, 'It must learn a sequence of actions by trying and being rewarded.']],
    why: 'Start from the problem, not the algorithm: a number, a category, a picture, hidden groups, or a chain of decisions?' },
  { w: 'reveal', id: 'p1', title: 'Judge’s verdict', q: 'The neural network scored 97% on training data but 71% on new data; the decision tree scored 84% and 82%. Which would you choose, and why?', a: 'The decision tree: its training and test scores are close, so it generalizes well. The neural network is overfitting (big gap). With small science-fair data, a simpler, explainable model is the wiser choice. Comparing models on <b>unseen</b> data is what matters.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Why is it worth trying several models rather than falling in love with the fanciest one?' }
]);

/* ===================== A4.4 Ethical considerations ===================== */
CASE('A4.4.1', [
  story(`<p>A company’s hiring AI rejected more women than men. Nobody programmed it to; it learned from ten years of past hiring decisions, which were biased. Mira frowns. “So the AI copied our mistakes, and did it faster.” Bit nods: “Today’s case is about right and wrong.”</p>`),
  { w: 'cards', id: 'c1', title: 'Ethical issues to investigate', cards: [
    ['⚖️ Bias', 'A model inherits the slant of its training data. If a group is missing or misrepresented in the examples, the model serves that group worse (face recognition that is less accurate for darker skin).'],
    ['🤲 Algorithmic fairness', 'Even with good intentions, an algorithm can treat groups unequally in hiring, lending or policing. Fairness has to be defined, measured and tested for. It doesn’t happen by default.'],
    ['🕵️ Accountability', 'When a model makes a harmful decision, who is responsible: developers, the company, the user?'],
    ['🔍 Transparency', 'Complex “black box” models are hard to explain. People deserve to know why decisions about them were made.'],
    ['🔐 Privacy', 'Privacy is a human right. Models trained on personal data can leak it or make surveillance easy, and “free” services are often paid for with your data.'],
    ['✍️ Consent', 'People should know what is collected about them and how it will be used, and be able to say no. A box nobody reads isn’t informed consent.'],
    ['🛡️ Security', 'ML systems can be hacked, tricked with doctored inputs, or misused. A model that can be manipulated can’t be trusted.'],
    ['🌱 Environmental impact', 'Training large models uses huge energy and water.'],
    ['💼 Societal impact', 'ML can shake up whole industries, replace some jobs and create others, change how we talk to each other, and shift power to whoever owns the data and the models.'],
    ['🎨 Ownership', 'Who owns content generated by AI trained on others’ work?']] },
  { w: 'debate', id: 'd1', title: 'Should the machine hit delete?', claim: 'Social media platforms should let machine learning remove harmful posts automatically, without waiting for a human.',
    pro: [['Speed against misinformation', 'AI-generated fake news can reach millions within hours. Only an automatic system can keep pace.'], ['It shields people from abuse', 'Harassment and hate speech can come down before the person targeted ever sees them.'], ['It spares human moderators', 'People who review the worst content all day pay a real price for it. A machine can take the first pass.']],
    con: [['Models carry bias', 'Moderation models have been found to flag ordinary posts in one dialect far more often than in another. Automatic removal would silence those speakers.'], ['Nobody answers for mistakes', 'When a post vanishes wrongly, who is accountable: the platform, the engineers, the model? With no human in the loop there is nobody to ask.'], ['It has to watch everything', 'To judge every post, the system must read every post, private details included.'], ['Anonymous accounts adapt', 'Untraceable fake accounts change their wording and try again, while honest users get caught in the net.']],
    verdict: 'Most platforms settle in the middle: machines flag and rank, people decide the hard cases, and users can appeal. The worries in this debate, misinformation, bias, harassment, anonymity without accountability, and privacy, are the ones to weigh whenever machine learning meets online communication.' },
  clue('Mistaken, or meant to mislead?', `<p><b>Misinformation</b> is false information shared by someone who believes it: an honest mistake that spreads. <b>Disinformation</b> is false information created on purpose to deceive. Machine learning supercharges both. It can write convincing text in seconds and produce <b>deepfakes</b>: video or audio of a real person saying things they never said. And moderation is a tightrope too: the same model that removes abuse may wrongly silence an innocent account, and anonymity protects vulnerable people and trolls alike.</p>`),
  { w: 'bins', id: 'b1', title: 'Which principle is at stake?', q: 'Mira is reviewing complaints about AI systems. Which ethical principle does each one mainly raise?', bins: ['Accountability', 'Transparency', 'Consent', 'Security'], items: [
    ['A delivery robot knocks someone over, and the maker, the operator and the shop all blame each other', 0, 'The question is who answers for the harm.'],
    ['A student is refused a scholarship by an algorithm and nobody can say why', 1, 'The decision can’t be explained or examined.'],
    ['A fitness app quietly sells members’ heart-rate data to an insurer', 2, 'Nobody agreed to that use of their data.'],
    ['Pranksters stick tape on a stop sign so a car’s vision system reads it as a speed limit', 3, 'The system has been tricked by a deliberately doctored input.'],
    ['A chatbot gives dangerous medical advice and its company says “the AI did it, not us”', 0, 'Someone has to be responsible. Software can’t be.'],
    ['A photo app uses your selfies to train its next model without asking', 2, 'Using personal data needs informed permission first.']],
    why: 'These principles lean on each other. You can’t hold anyone accountable for a decision nobody can explain, and consent means little if the data isn’t kept secure.' },
  { w: 'multi', id: 'mx', title: 'Reducing bias', q: 'Which actions help reduce bias in an ML system?', options: ['Collect more representative training data', 'Audit model results for different groups', 'Hide the model so nobody can check it', 'Include diverse people in the design team', 'Use only data from the majority group to keep it simple', 'Allow people to appeal automated decisions'], answers: [0, 1, 3, 5], why: 'Representative data, regular audits, diverse teams and human appeal processes all help. Hiding the model and narrowing data make bias worse.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Choose one ML system that affects young people (social feeds, exam proctoring, school admissions…). What is one ethical risk, and one safeguard you’d require?' }
]);

CASE('A4.4.2', [
  story(`<p>Mira imagines a day in 2035: AR glasses label everyone she meets, an AI tutor watches her face to detect boredom, and quantum computers crack today’s encryption. Exciting? Creepy? Both? Bit hands her a notebook: “Rules written today may not fit tomorrow. Let’s keep asking questions.”</p>`),
  `<p>As technologies weave into daily life, ethical guidelines need <b>continual reassessment</b>: laws and norms lag behind new capabilities, and new uses create new harms and benefits.</p>`,
  table(['Emerging technology', 'Possible benefits', 'Possible concerns'], [
    ['<b>Quantum computing</b>', 'Faster drug discovery, materials science, optimization', 'Could break current encryption; unequal access to the power'],
    ['<b>Augmented reality (AR)</b>', 'Hands-on learning, navigation, remote surgery support', 'Recording bystanders, distraction and safety, data about where you look'],
    ['<b>Virtual reality (VR)</b>', 'Immersive training, therapy, empathy-building experiences', 'Addiction, motion sickness, harassment in virtual spaces, biometric data'],
    ['<b>Pervasive AI</b>', 'Convenience, accessibility, personalized health', 'Constant surveillance, manipulation, loss of autonomy, deepening inequality']
  ]),
  { w: 'debate', id: 'd1', title: 'The tutor that watches', claim: 'Schools should use an AI tutor that watches students’ faces to tell when they are bored or confused.',
    pro: [['Help arrives sooner', 'A tutor that notices confusion can slow down or try another explanation before a student gives up.'], ['Fairer attention', 'One teacher cannot watch thirty faces. Quiet students who never ask would be noticed too.'], ['Better information for teachers', 'Patterns across a class show which lessons are not landing.']],
    con: [['Privacy', 'A camera reading your face all day collects some of the most personal data there is. Who keeps it, and for how long?'], ['Autonomy', 'Students who know they are watched may perform “looking interested” instead of thinking freely.'], ['Equity', 'If only wealthy schools can afford it, the gap widens. And face-reading models work less well for some groups than for others.'], ['Safety', 'A misread face could label a student as struggling, or as fine, when they are not, and decisions would follow.']],
    verdict: 'New technology rarely arrives with its rules already written. A useful habit is to ask four questions of anything new: what does it do to <b>privacy</b>, to fairness (<b>equity</b>), to people’s freedom to choose (<b>autonomy</b>) and to <b>safety</b>? Then decide which safeguards, such as consent, limits on data and human oversight, must be in place first.' },
  { w: 'reveal', id: 'p1', title: 'Mitigating the risks', q: 'Brainstorm: how can society reduce the risks of emerging technologies? Then compare with Bit’s list.', a: '<ul><li>Laws and regulation that are reviewed regularly (e.g. data protection, AI acts)</li><li>Ethics-by-design: build privacy and fairness in from the start</li><li>Transparency and explainability requirements</li><li>Independent audits and impact assessments</li><li>Public education and digital literacy</li><li>Including diverse voices in decision-making</li><li>Post-quantum cryptography before it’s needed</li></ul>' },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Write a short “promise” you’d want every tech company to make to your generation. Why those words?' }
]);
