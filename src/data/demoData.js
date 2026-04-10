export const demoInput = {
  headline: 'BREAKING: Scientists Discover New Planet Made Entirely of Diamonds',
  articleBody: `In a shocking revelation, NASA scientists announced today that a newly discovered exoplanet, 
located just 40 light-years from Earth, appears to be composed entirely of compressed carbon — 
essentially making it a giant diamond. The planet, dubbed "Luxuria-1," was detected using the 
James Webb Space Telescope. Dr. Sarah Mitchell, lead researcher, claims the planet could be 
worth "quintillions of dollars." Critics have raised concerns about the validity of these claims, 
noting that the original paper has not yet been peer-reviewed and the data was collected during 
a period of known instrument calibration issues.`,
  imageUrl: '',
  sourceType: 'Social Media',
};

export const demoResult = {
  id: 'demo-result',
  isDemo: true,
  headline: demoInput.headline,
  sourceType: demoInput.sourceType,
  timestamp: new Date().toISOString(),
  cnnScore: 62,
  cnnFinding: 'No image was provided for analysis. Unable to verify visual authenticity — this alone is a yellow flag for social media posts claiming breaking news.',
  rnnScore: 74,
  rnnFinding: 'Text contains sensationalist language ("BREAKING", "shocking revelation"), unverified superlatives ("quintillions of dollars"), and lacks proper source attribution typical of misinformation.',
  annScore: 69,
  verdict: 'FAKE',
  confidence: 69,
  sourceCredibility: 'Low',
  explanations: [
    {
      reason: 'Sensationalist Language',
      detail: 'The headline uses classic clickbait patterns: all-caps "BREAKING", extreme claims about a planet "made entirely of diamonds" to drive emotional engagement.',
      model: 'RNN',
      type: 'fake',
    },
    {
      reason: 'No Peer Review',
      detail: 'The article explicitly mentions the research has not been peer-reviewed, significantly reducing scientific credibility of the claims.',
      model: 'RNN',
      type: 'fake',
    },
    {
      reason: 'Unreliable Source Type',
      detail: 'Content sourced from Social Media has a low credibility weight (0.3), increasing the overall fake-news probability score.',
      model: 'ANN',
      type: 'fake',
    },
    {
      reason: 'No Visual Evidence',
      detail: 'No image was provided despite the claim being an extraordinary scientific discovery — legitimate outlets typically include telescope imagery or data visualizations.',
      model: 'CNN',
      type: 'fake',
    },
    {
      reason: 'Named Researcher Exists',
      detail: 'The article references a named researcher (Dr. Sarah Mitchell) and a real instrument (JWST), which adds some surface-level plausibility to the text.',
      model: 'RNN',
      type: 'real',
    },
  ],
};
