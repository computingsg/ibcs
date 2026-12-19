/* A4 Machine learning: The Learning Greenhouse */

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
    ['Predicting house prices from 10,000 past sales with known prices', 0],
    ['Grouping shoppers into segments nobody has defined yet', 1],
    ['A robot vacuum improving its route by bumping into things less', 2],
    ['Adapting an image model trained on everyday photos to spot skin conditions', 3],
    ['Flagging emails as spam using emails users already marked', 0],
    ['An AI learning to play a racing game by maximising its score', 2]] },
  { w: 'match', id: 'm1', title: 'ML out in the wild', pairs: [
    ['Finding that people who buy noodles also buy eggs', 'Market basket analysis'],
    ['Spotting tumours in MRI scans', 'Medical imaging diagnostics'],
    ['Translating a menu from Japanese to English', 'Natural language processing'],
    ['A self-driving car recognising pedestrians and cyclists', 'Object detection and classification'],
    ['A warehouse robot finding its way around shelves', 'Robotics navigation'],
    ['Deciding whether product reviews are happy or angry', 'Sentiment analysis']] },
  tok(`If a model learns from past human decisions, does it learn knowledge, or just our habits? What does it mean for a machine to “know” something?`),
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Pick an app you use daily. Which kind of machine learning do you think it uses, and what data might it learn from?' }
]);

CASE('A4.1.2', [
  story(`<p>Training a giant language model needs a warehouse full of humming chips; recognising a face on Mira’s phone happens in a split second on a chip smaller than a fingernail. Same field, totally different hardware. Bit hands Mira a parts catalogue.</p>`),
  table(['Hardware', 'What it is', 'Great for'], [
    ['<b>GPU</b> (graphics processing unit)', 'Thousands of simple cores doing the same maths in parallel', 'Training and running neural networks; the workhorse of deep learning'],
    ['<b>TPU</b> (tensor processing unit)', 'Google’s chip specialised for tensor (multi-dimensional array) maths', 'Very large training jobs in the cloud'],
    ['<b>ASIC</b> (application-specific integrated circuit)', 'A chip designed for one job only: fast and energy-efficient, but not reprogrammable', 'Mass-produced devices, e.g. a phone’s neural engine'],
    ['<b>FPGA</b> (field-programmable gate array)', 'A chip whose circuits can be reconfigured after manufacture', 'Prototyping, low-latency inference, changing algorithms'],
    ['<b>Edge devices</b>', 'Phones, cameras, sensors and microcontrollers running models locally', 'Real-time, private, offline inference (no round trip to the cloud)'],
    ['<b>Cloud platforms</b>', 'Rented computing (AWS, Azure, Google Cloud) on demand', 'Scaling up for training without buying hardware'],
    ['<b>HPC centres</b> (high-performance computing)', 'Supercomputers with huge numbers of linked processors', 'Scientific ML: climate, protein folding, physics']
  ]),
  clue('Training vs inference', `<p><b>Training</b> (learning from data) needs massive compute and memory, usually GPUs/TPUs in data centres. <b>Inference</b> (using the trained model to predict) needs much less, so it can often run on edge devices. Also consider: <b>processing power</b>, <b>storage</b> for data sets, <b>memory</b>, <b>energy use</b>, <b>latency</b> and <b>cost</b>.</p>`),
  { w: 'bins', id: 'b1', title: 'Match the scenario to the hardware', bins: ['Edge device', 'GPU / TPU cluster', 'ASIC', 'FPGA'], items: [
    ['A smart doorbell recognising faces without internet', 0],
    ['Training a new large language model for three months', 1],
    ['A chip built only to run face unlock in 100 million phones', 2],
    ['A trading firm that keeps changing its low-latency model logic in hardware', 3],
    ['A drone avoiding trees in real time', 0],
    ['A research lab training image models on millions of photos', 1]] },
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
    ['Height recorded as 17.2 m', 0], ['Two identical rows for order #881', 1], ['Blank email field', 2], ['Prices written as “$5”, “5.00 SGD” and “five”', 3], ['Shoe size in a model predicting exam results', 4], ['Date of birth missing for 12 people', 2]] },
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
  { w: 'match', id: 'm2', title: 'Name the strategy', pairs: [['Rank features by correlation with price, keep the top 10', 'Filter method'], ['Try adding features one at a time, retraining each time, and keep the ones that improve accuracy', 'Wrapper method'], ['A decision tree naturally uses only the most informative splits', 'Embedded method'], ['“Height in cm” and “height in inches” both present: drop one', 'Removing redundant features']] },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Could removing a feature like “gender” from a hiring model fully remove bias? What other features might secretly carry the same information?' }
]);

CASE('A4.2.3', [
  story(`<p>A property website tracks 300 features per home. With only 2,000 homes in the data set, the model memorises odd quirks and predicts badly. Bit explains with a game: “Find your friend in a corridor (1D), a field (2D), a building (3D)… now a 300-dimensional maze. Everyone ends up lonely and far apart.”</p>`),
  `<p>The <span class="keyterm">curse of dimensionality</span>: as the number of features (dimensions) grows, data becomes sparse, and models need far more data to learn reliably.</p>`,
  { w: 'cards', id: 'c1', title: 'Symptoms of the curse', cards: [
    ['🎯 Overfitting', 'With many features, the model can fit noise in the training data and generalise poorly.'],
    ['⏱️ Computational complexity', 'More features mean more calculations, longer training and more energy.'],
    ['🌌 Data sparsity', 'Points spread thinly through a huge space; most regions have no examples.'],
    ['📏 Distance metrics break down', 'In high dimensions, all points look roughly equally far apart, hurting K-NN and clustering.'],
    ['👀 Visualization', 'We can only plot 2 or 3 dimensions; patterns in 300 are invisible to us.'],
    ['📈 Sample size', 'The data needed grows rapidly (often exponentially) with the number of dimensions.'],
    ['💾 Memory usage', 'Storing and processing wide data sets takes a lot of memory.']] },
  clue('The cure: dimensionality reduction', `<p>Reduce the number of features while keeping the important information: <b>feature selection</b> (keep a subset) or <b>feature extraction</b> (combine features into fewer new ones, e.g. <b>principal component analysis, PCA</b>, which merges correlated features like “number of rooms” and “floor area” into one “size” component). Benefits: less overfitting, faster training, less storage, and data you can visualise.</p>`),
  { w: 'quiz', id: 'q1', title: 'Spot the reduction', q: 'A data set has “floor area”, “number of rooms” and “number of bathrooms”, all strongly correlated. PCA combines them into one “home size” component. What has happened?', options: ['Feature extraction: three dimensions reduced to one', 'Data cleaning: removing errors', 'Normalization: values scaled 0–1', 'Overfitting'], answer: 0, why: 'PCA creates new combined features (components) that keep most of the variation with fewer dimensions.' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Explain the curse of dimensionality to a friend using an analogy of your own (not the corridor one!).' }
]);

/* ===================== A4.3 Machine learning approaches (HL) ===================== */
CASE('A4.3.1', [
  story(`<p>Mira’s cousin runs a bubble tea shop and wonders: “If tomorrow is 34 °C, how many cups will I sell?” Mira plots past days: hotter days, more cups. Bit draws a straight line through the dots. “That line is a model. Let’s make it the <em>best</em> line.”</p>`),
  `<p><span class="keyterm">Linear regression</span> models the relationship between an <b>independent (predictor) variable</b> x and a <b>dependent (response) variable</b> y with a straight line <b>y = mx + c</b> (often written y = β₀ + β₁x), chosen to minimise the squared errors between predictions and actual values. It predicts <b>continuous</b> outcomes.</p>`,
  terms([['Slope (m, β₁)', 'How much y changes for each one-unit increase in x. Positive = rising, negative = falling.'], ['Intercept (c, β₀)', 'The predicted y when x = 0 (sometimes not meaningful in real life).'], ['Residual', 'Actual y minus predicted y for a point.'], ['R² (coefficient of determination)', 'Proportion of the variation in y explained by the model, from 0 to 1. Closer to 1 = better fit.'], ['MSE (mean squared error)', 'Average of the squared residuals. Smaller = better fit.']]),
  { w: 'regress', id: 's1', title: 'Regression lab', q: 'Click to add points, drag them around, and watch the best-fit line, slope, intercept and R² update. Try to make R² close to 1, then add one wild outlier.', xl: 'temperature (×4 °C)', yl: 'cups sold (×20)' },
  { w: 'fill', id: 'f1', title: 'Predict!', q: 'A model for the shop is <code>cups = 12 × temperature − 150</code>. Answer the questions.', blanks: [['Cups predicted at 30 °C', '210', 'numeric'], ['The slope (cups per extra degree)', '12', 'numeric'], ['The intercept', '-150', 'numeric']], why: '12 × 30 − 150 = 210. The intercept −150 (negative cups at 0 °C) shows that intercepts can be meaningless outside the data range.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Would you trust this model to predict sales at 45 °C? Why is predicting outside your data (extrapolation) risky?' }
]);

CASE('A4.3.2', [
  story(`<p>A fruit stall owner wants a machine to sort fruit automatically by weight and sweetness. Mira tries two detectives: <b>K-NN</b> asks “who are your nearest neighbours?”, and a <b>decision tree</b> plays twenty questions.</p>`),
  `<p><span class="keyterm">Classification</span> is supervised learning that predicts <b>discrete categories</b> (labels) such as “apple / orange” or “spam / not spam”.</p>`,
  panels([
    ['📍 K-Nearest Neighbours (K-NN)', '<ol><li>Choose K (e.g. 3)</li><li>Measure the distance from the new item to every training example</li><li>Take the K closest</li><li>Majority vote decides the label</li></ol><p>Simple, no training phase, but slow on big data and sensitive to scaling. Used in recommendation (users or items similar to yours: collaborative filtering).</p>'],
    ['🌳 Decision trees', '<p>A flowchart of yes/no questions on features (“weight > 150 g?”), splitting the data until leaves give a label. Easy to explain, handles mixed data, but can overfit if grown too deep. Used in medical diagnosis, credit decisions.</p>']
  ]),
  { w: 'knn', id: 's1', title: 'K-NN playground', q: 'Click to place a mystery fruit. Change K and see how the vote changes. Can you find a spot where K = 1 and K = 5 disagree?', labels: ['🍎 Apple', '🍊 Orange'], xl: 'weight', yl: 'sweetness' },
  fig(`<svg viewBox="0 0 640 260" role="img" aria-label="Decision tree classifying fruit">
  <g font-size="14" text-anchor="middle">
  <rect x="230" y="10" width="180" height="44" rx="12" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="2"/><text x="320" y="37" font-weight="800">Weight &gt; 150 g?</text>
  <line x1="280" y1="54" x2="150" y2="110" stroke="#9B5DE5" stroke-width="2"/><line x1="360" y1="54" x2="490" y2="110" stroke="#9B5DE5" stroke-width="2"/>
  <text x="200" y="78">no</text><text x="440" y="78">yes</text>
  <rect x="60" y="110" width="180" height="44" rx="12" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="2"/><text x="150" y="137" font-weight="800">Colour = red?</text>
  <rect x="400" y="110" width="180" height="44" rx="12" fill="#EEE3FB" stroke="#9B5DE5" stroke-width="2"/><text x="490" y="137" font-weight="800">Sweetness &gt; 7?</text>
  <line x1="110" y1="154" x2="70" y2="200" stroke="#9B5DE5" stroke-width="2"/><line x1="190" y1="154" x2="230" y2="200" stroke="#9B5DE5" stroke-width="2"/>
  <line x1="450" y1="154" x2="410" y2="200" stroke="#9B5DE5" stroke-width="2"/><line x1="530" y1="154" x2="570" y2="200" stroke="#9B5DE5" stroke-width="2"/>
  <text x="70" y="225" font-size="22">🍋</text><text x="70" y="248">lemon</text><text x="230" y="225" font-size="22">🍒</text><text x="230" y="248">cherry</text>
  <text x="410" y="225" font-size="22">🍊</text><text x="410" y="248">orange</text><text x="570" y="225" font-size="22">🥭</text><text x="570" y="248">mango</text>
  <text x="85" y="185" font-size="12">no</text><text x="220" y="185" font-size="12">yes</text><text x="425" y="185" font-size="12">no</text><text x="560" y="185" font-size="12">yes</text></g></svg>`, 'A decision tree: each question splits the data until a leaf gives the class.'),
  { w: 'fill', id: 'f1', title: 'Follow the tree', q: 'Using the tree above, classify each fruit.', blanks: [['120 g, red, sweetness 8', 'cherry'], ['200 g, orange, sweetness 9', 'mango'], ['180 g, orange, sweetness 5', 'orange']] },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'A doctor must explain a diagnosis to a patient. Would you prefer a decision tree or a K-NN model, and why?' }
]);

CASE('A4.3.3', [
  story(`<p>A hospital tests an AI that screens X-rays for a rare disease. It boasts “99% accuracy!” Mira digs in: only 1% of patients have the disease, so a model that always says “healthy” would also score 99%. Bit gasps: “Accuracy can lie. We need better magnifying glasses.”</p>`),
  terms([
    ['Accuracy', '(TP + TN) / total. Proportion of all predictions that were correct.'],
    ['Precision', 'TP / (TP + FP). Of the items predicted positive, how many really were?'],
    ['Recall (sensitivity)', 'TP / (TP + FN). Of the actual positives, how many did we catch?'],
    ['F1 score', '2 × precision × recall / (precision + recall). Balances the two.']]),
  { w: 'metrics', id: 's1', title: 'Confusion matrix lab', q: 'Adjust the counts. Can you make accuracy high but recall terrible? Which metric matters most for a disease screen?', pos: 'sick', neg: 'healthy', start: { TP: 5, FP: 5, FN: 5, TN: 985 } },
  { w: 'bins', id: 'b1', title: 'Which metric matters most?', bins: ['Precision', 'Recall'], items: [['Cancer screening: missing a case is dangerous', 1], ['Spam filter: an important email wrongly sent to spam is costly', 0], ['Airport security: must catch every threat', 1], ['Recommending a costly treatment only when sure', 0]] },
  clue('Tuning the knobs', `<p><b>Hyperparameters</b> are settings chosen <em>before</em> training, not learned from data: K in K-NN, maximum depth of a tree, learning rate, number of layers. <b>Hyperparameter tuning</b> tries different values (e.g. grid search, random search, cross-validation) to get the best performance on <em>unseen</em> validation data.</p>`),
  panels([
    ['😵 Overfitting', 'The model learns the training data too well, including noise. Very high training accuracy, poor on new data. (Like memorising past papers word for word.) Fixes: more data, simpler model, fewer features, regularization, early stopping.'],
    ['😴 Underfitting', 'The model is too simple to capture the pattern. Poor on training and new data. (Like only reading the chapter titles.) Fixes: more complex model, better features, more training.']
  ]),
  { w: 'quiz', id: 'q1', title: 'Diagnose the model', q: 'A decision tree scores 100% on training data and 62% on test data. What is happening and what might help?', options: ['Overfitting: limit the tree depth', 'Underfitting: make the tree deeper', 'The test data is wrong', 'Perfect model: deploy it'], answer: 0, why: 'A huge gap between training and test performance is the classic sign of overfitting. Limiting max depth (a hyperparameter) simplifies the tree.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'When have you “overfitted” in your own studying (memorised answers without understanding)? How did you notice?' }
]);

CASE('A4.3.4', [
  story(`<p>A bookstore has 50,000 customers and no idea who they are. Nobody has labelled them “students” or “parents” or “collectors”. Mira lets the data speak: group people by what and how they buy. Bit calls it <b>clustering</b>: “It’s like sorting a pile of mystery socks into pairs without knowing the patterns in advance.”</p>`),
  `<p><span class="keyterm">Clustering</span> is unsupervised learning that groups data points so that points in the same cluster are more similar to each other than to points in other clusters.</p>`,
  { w: 'kmeans', id: 's1', title: 'K-means lab', q: 'Place points (or use the sample), choose K, then <b>step</b> through: assign each point to the nearest centroid, move each centroid to the mean of its points, repeat until nothing changes.', xl: 'books per month', yl: 'average price' },
  { w: 'cards', id: 'c1', title: 'Other clustering techniques', cards: [
    ['🌳 Hierarchical clustering', 'Builds a tree of clusters (a <b>dendrogram</b>) by repeatedly merging the closest clusters (or splitting). Cut the tree at any level to choose how many clusters.'],
    ['🌫️ DBSCAN (density-based)', 'Groups points packed closely together and marks lonely points in sparse areas as <b>noise</b>. Finds odd-shaped clusters, no K needed.'],
    ['⛰️ Mean shift', 'Each point “climbs” towards the densest nearby area; points reaching the same peak form a cluster. Finds the number of clusters automatically.']] },
  { w: 'match', id: 'm1', title: 'Clustering in business', pairs: [['Splitting customers into groups like “bargain hunters” and “premium buyers”', 'Market segmentation'], ['Sending each group different recommendations and offers', 'Personalized marketing'], ['Setting discounts for price-sensitive clusters', 'Pricing strategy']] },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Clustering might label a group of customers “low value”. How could this affect how they’re treated? Is that fair?' }
]);

CASE('A4.3.5', [
  story(`<p>The school canteen notices queues for milo and kaya toast always seem to come together. Mira wants proof: “If someone buys toast, how likely are they to buy milo too?” Bit pulls out receipts: “Let’s mine some rules.”</p>`),
  `<p><span class="keyterm">Association rule mining</span> finds “if A then B” relationships (A → B) in large transaction data sets.</p>`,
  terms([['Support', 'How often the itemset appears: (transactions containing A and B) / (all transactions).'], ['Confidence', 'How often B is bought when A is: support(A ∪ B) / support(A).'], ['Lift', 'confidence(A → B) / support(B). Lift > 1 means A and B occur together more than by chance.']]),
  { w: 'order', id: 'o1', title: 'The Apriori algorithm, step by step', items: ['Prepare the data as a list of transactions', 'Set minimum support and minimum confidence thresholds', 'Count single items and keep frequent ones (support ≥ minimum)', 'Combine frequent items into larger candidate itemsets', 'Keep only frequent larger itemsets (any itemset containing an infrequent subset is pruned: the Apriori property)', 'Generate rules from frequent itemsets and keep those with enough confidence'] },
  { w: 'apriori', id: 's1', title: 'Canteen receipts lab', q: 'Explore rules from these canteen receipts. Change the thresholds and find a rule with lift above 1.', baskets: [['toast', 'milo', 'egg'], ['toast', 'milo'], ['noodles', 'milo'], ['toast', 'egg'], ['toast', 'milo', 'egg'], ['noodles', 'iced tea'], ['toast', 'milo'], ['noodles', 'egg', 'iced tea'], ['milo'], ['toast', 'milo', 'noodles']] },
  { w: 'fill', id: 'f1', title: 'Calculate by hand', q: 'In 10 transactions, toast appears in 6, milo in 7, and toast with milo in 5.', blanks: [['Support(toast → milo) as a decimal', ['0.5', '.5']], ['Confidence(toast → milo) to 2 d.p.', ['0.83', '.83']], ['Lift to 2 d.p.', ['1.19', '1.2']]], why: 'Support = 5/10 = 0.5. Confidence = 5/6 ≈ 0.83. Lift = 0.83 / 0.7 ≈ 1.19 (more than 1, so a real association).' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Association does not mean causation. Toast and milo might both be popular at breakfast time. What hidden factor could explain a rule you found?' }
]);

CASE('A4.3.6', [
  story(`<p>Bit wants to learn to cross a maze to reach a battery. Nobody gives it a map. It wanders, bumps into walls (−1), finds the battery (+10), and slowly gets smarter. Mira cheers from the side: “You’re learning by experience, just like me!”</p>`),
  terms([['Agent', 'The learner/decision-maker (Bit).'], ['Environment', 'The world the agent acts in (the maze).'], ['State', 'The current situation (Bit’s square).'], ['Action', 'A choice the agent can make (up, down, left, right).'], ['Reward', 'Feedback after an action: positive or negative.'], ['Policy', 'The agent’s strategy: which action to take in each state.'], ['Cumulative reward', 'The total reward over time, which the agent tries to maximise.']]),
  { w: 'qlearn', id: 's1', title: 'Teach Bit the maze', q: 'Train the agent episode by episode. Watch the values spread backwards from the goal. Then raise and lower the exploration rate (ε): what changes?' },
  clue('Explore or exploit?', `<p><b>Exploration:</b> trying new actions to discover better rewards (maybe there’s a shortcut!). <b>Exploitation:</b> using the best action known so far. Too much exploring wastes time; too much exploiting can get stuck with a mediocre strategy. A common balance (ε-greedy) explores with a small probability ε, often decreasing it as the agent learns.</p>`),
  { w: 'bins', id: 'b1', title: 'Exploring or exploiting?', bins: ['Exploration', 'Exploitation'], items: [['Ordering your usual favourite at the hawker centre', 1], ['Trying a stall you’ve never been to', 0], ['A game AI testing an untried jump', 0], ['A game AI repeating the route that scored highest', 1]] },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'How do you balance exploration and exploitation in your own learning (e.g. trying new study methods vs sticking with what works)?' }
]);

CASE('A4.3.7', [
  story(`<p>A delivery rider must visit 8 places across Singapore and return home. There are over 20,000 possible routes. Instead of checking them all, Mira breeds routes like a gardener breeds flowers: keep the best, mix them, add a little mutation. “Survival of the fittest… route!”</p>`),
  `<p>A <span class="keyterm">genetic algorithm (GA)</span> is an optimisation technique inspired by natural evolution. It evolves a <b>population</b> of candidate solutions over many <b>generations</b>.</p>`,
  { w: 'order', id: 'o1', title: 'The GA life cycle', items: ['Initialise: create a random population of candidate solutions', 'Evaluate: measure each one’s fitness (e.g. shorter route = fitter)', 'Select: choose fitter individuals as parents', 'Crossover: combine parts of two parents to make children', 'Mutate: make small random changes (e.g. swap two cities) to keep diversity', 'Repeat with the new generation until good enough or time runs out'] },
  { w: 'ga', id: 's1', title: 'Evolve a delivery route', q: 'Run the evolution and watch the best route improve over generations. Increase the mutation rate: does it help or hurt?' },
  { w: 'match', id: 'm1', title: 'GAs in the real world', pairs: [['Finding the shortest route through many cities', 'Travelling salesperson / route planning'], ['Positioning turbines to capture the most wind', 'Wind farm layout'], ['Arranging exam timetables with no clashes', 'Scheduling'], ['Evolving an antenna shape for a satellite', 'Engineering design']] },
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
  clue('How networks learn', `<p>Training feeds examples forward, compares the output with the correct answer using a <b>loss function</b>, then uses <b>backpropagation</b> to nudge every weight slightly in the direction that reduces the error (gradient descent). Repeat thousands of times. A single perceptron can only separate data with a straight line; multiple hidden layers let networks model complex, non-linear patterns (like recognising handwriting).</p>`),
  { w: 'match', id: 'm1', title: 'Network parts', pairs: [['Receives the raw features (e.g. pixel values)', 'Input layer'], ['Learns intermediate patterns', 'Hidden layer'], ['Produces the prediction', 'Output layer'], ['Strength of a connection, adjusted in training', 'Weight'], ['Decides how strongly a node “fires”', 'Activation function']] },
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
  { w: 'bins', id: 'b1', title: 'Pick a sensible model', bins: ['Linear regression', 'Decision tree', 'CNN', 'K-means', 'Reinforcement learning'], items: [['Predict electricity use from temperature', 0], ['Approve loans with reasons the customer can understand', 1], ['Detect road signs in dashcam video', 2], ['Find natural groups of music listeners', 3], ['Teach a robot arm to stack blocks', 4]] },
  { w: 'reveal', id: 'p1', title: 'Judge’s verdict', q: 'The neural network scored 97% on training data but 71% on new data; the decision tree scored 84% and 82%. Which would you choose, and why?', a: 'The decision tree: its training and test scores are close, so it generalises well. The neural network is overfitting (big gap). With small science-fair data, a simpler, explainable model is the wiser choice. Comparing models on <b>unseen</b> data is what matters.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Why is it worth trying several models rather than falling in love with the fanciest one?' }
]);

/* ===================== A4.4 Ethical considerations ===================== */
CASE('A4.4.1', [
  story(`<p>A company’s hiring AI rejected more women than men. Nobody programmed it to; it learned from ten years of past hiring decisions, which were biased. Mira frowns. “So the AI copied our mistakes, and did it faster.” Bit nods: “Today’s case is about right and wrong.”</p>`),
  { w: 'cards', id: 'c1', title: 'Ethical issues to investigate', cards: [
    ['⚖️ Bias and fairness', 'Training data that under-represents or misrepresents groups leads to unfair outcomes (face recognition less accurate for darker skin; biased hiring or lending).'],
    ['🕵️ Accountability', 'When a model makes a harmful decision, who is responsible: developers, the company, the user?'],
    ['🔍 Transparency', 'Complex “black box” models are hard to explain. People deserve to know why decisions about them were made.'],
    ['🔐 Privacy', 'Models trained on personal data can reveal it or enable surveillance. Consent and data protection matter.'],
    ['🌱 Environmental impact', 'Training large models uses huge energy and water.'],
    ['💼 Jobs and society', 'Automation can replace tasks and shift power to those who own data and models.'],
    ['🎨 Ownership', 'Who owns content generated by AI trained on others’ work?']] },
  { w: 'match', id: 'm1', title: 'Machine learning in online communication', pairs: [['AI-generated fake news spreading quickly', 'Misinformation and disinformation'], ['Content moderation that flags one dialect more than others', 'Bias and discrimination'], ['Bots flooding someone with abusive replies', 'Online harassment and hate speech'], ['Fake accounts that can’t be traced', 'Anonymity and lack of accountability'], ['Recommendation engines tracking everything you click', 'Privacy concerns']] },
  { w: 'multi', id: 'mx', title: 'Reducing bias', q: 'Which actions help reduce bias in an ML system?', options: ['Collect more representative training data', 'Audit model results for different groups', 'Hide the model so nobody can check it', 'Include diverse people in the design team', 'Use only data from the majority group to keep it simple', 'Allow people to appeal automated decisions'], answers: [0, 1, 3, 5], why: 'Representative data, regular audits, diverse teams and human appeal processes all help. Hiding the model and narrowing data make bias worse.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Choose one ML system that affects young people (social feeds, exam proctoring, school admissions…). What is one ethical risk, and one safeguard you’d require?' }
]);

CASE('A4.4.2', [
  story(`<p>Mira imagines a day in 2035: AR glasses label everyone she meets, an AI tutor watches her face to detect boredom, and quantum computers crack today’s encryption. Exciting? Creepy? Both? Bit hands her a notebook: “Rules written today may not fit tomorrow. Let’s keep asking questions.”</p>`),
  `<p>As technologies weave into daily life, ethical guidelines need <b>continual reassessment</b>: laws and norms lag behind new capabilities, and new uses create new harms and benefits.</p>`,
  table(['Emerging technology', 'Possible benefits', 'Possible concerns'], [
    ['<b>Quantum computing</b>', 'Faster drug discovery, materials science, optimisation', 'Could break current encryption; unequal access to the power'],
    ['<b>Augmented reality (AR)</b>', 'Hands-on learning, navigation, remote surgery support', 'Recording bystanders, distraction and safety, data about where you look'],
    ['<b>Virtual reality (VR)</b>', 'Immersive training, therapy, empathy-building experiences', 'Addiction, motion sickness, harassment in virtual spaces, biometric data'],
    ['<b>Pervasive AI</b>', 'Convenience, accessibility, personalised health', 'Constant surveillance, manipulation, loss of autonomy, deepening inequality']
  ]),
  { w: 'bins', id: 'b1', title: 'Which right is at stake?', bins: ['Privacy', 'Equity', 'Autonomy', 'Safety'], items: [['AR glasses identifying strangers without consent', 0], ['Only wealthy schools can afford AI tutors', 1], ['An app nudging you to keep scrolling', 2], ['A self-driving car’s software update causes crashes', 3], ['Smart speakers recording conversations', 0], ['Quantum computing power held by a few nations', 1]] },
  { w: 'reveal', id: 'p1', title: 'Mitigating the risks', q: 'Brainstorm: how can society reduce the risks of emerging technologies? Then compare with Bit’s list.', a: '<ul><li>Laws and regulation that are reviewed regularly (e.g. data protection, AI acts)</li><li>Ethics-by-design: build privacy and fairness in from the start</li><li>Transparency and explainability requirements</li><li>Independent audits and impact assessments</li><li>Public education and digital literacy</li><li>Including diverse voices in decision-making</li><li>Post-quantum cryptography before it’s needed</li></ul>' },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Write a short “promise” you’d want every tech company to make to your generation. Why those words?' }
]);
