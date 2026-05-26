const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Load diseases and medicines database
const diseaseDatabase = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'diseases.json'), 'utf8'));

// Route: Get all symptoms (for autocomplete)
app.get('/api/symptoms', (req, res) => {
  const allSymptoms = new Set();
  diseaseDatabase.diseases.forEach(disease => {
    disease.symptoms.forEach(symptom => allSymptoms.add(symptom));
  });
  res.json(Array.from(allSymptoms).sort());
});

// Route: Get diagnosis and medicine recommendation
app.post('/api/diagnose', (req, res) => {
  const { symptoms, age, gender } = req.body;

  if (!symptoms || symptoms.length === 0) {
    return res.status(400).json({ error: 'Please provide at least one symptom' });
  }

  // Calculate matching diseases
  const matchedDiseases = diseaseDatabase.diseases.map(disease => {
    const matchingSymptoms = symptoms.filter(sym => 
      disease.symptoms.some(ds => ds.toLowerCase() === sym.toLowerCase())
    );
    
    if (matchingSymptoms.length > 0) {
      const matchPercentage = (matchingSymptoms.length / disease.symptoms.length) * 100;
      return {
        ...disease,
        matchPercentage: Math.round(matchPercentage),
        matchingSymptoms
      };
    }
    return null;
  }).filter(d => d !== null).sort((a, b) => b.matchPercentage - a.matchPercentage);

  if (matchedDiseases.length === 0) {
    return res.json({
      diagnosis: 'No matching condition found',
      diagnosis_en: 'No matching condition found',
      medicines: [],
      advice: 'Please consult a healthcare professional for proper diagnosis.',
      confidence: 0,
      matchedDiseases: []
    });
  }

  // Get top diagnosis
  const topDiagnosis = matchedDiseases[0];

  res.json({
    diagnosis: topDiagnosis.name,
    diagnosis_en: topDiagnosis.name_en,
    description: topDiagnosis.description,
    medicines: topDiagnosis.medicines,
    advice: topDiagnosis.advice,
    severity: topDiagnosis.severity,
    confidence: topDiagnosis.matchPercentage,
    matchedDiseases: matchedDiseases.slice(0, 5),
    warning: topDiagnosis.warning
  });
});

// Route: Get disease details
app.get('/api/disease/:id', (req, res) => {
  const disease = diseaseDatabase.diseases.find(d => d.id === parseInt(req.params.id));
  
  if (!disease) {
    return res.status(404).json({ error: 'Disease not found' });
  }

  res.json(disease);
});

// Route: Get all diseases
app.get('/api/diseases', (req, res) => {
  res.json(diseaseDatabase.diseases);
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Press Ctrl+C to stop the server`);
});
