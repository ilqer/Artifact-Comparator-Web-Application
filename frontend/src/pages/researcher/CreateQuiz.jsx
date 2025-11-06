import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AppTheme from '../../shared-theme/AppTheme';
import ColorModeSelect from '../../shared-theme/ColorModeSelect';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import Divider from '@mui/material/Divider';

const CreateQuiz = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    domain: '',
    timeLimit: ''
  });
  
  const [questions, setQuestions] = useState([{
    text: '',
    type: 'MULTIPLE_CHOICE',
    options: ['', '', '', ''],
    correctAnswer: ''
  }]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      text: '',
      type: 'MULTIPLE_CHOICE',
      options: ['', '', '', ''],
      correctAnswer: ''
    }]);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    console.log('Quiz Data:', { ...formData, questions });
    alert('Quiz created successfully!');
    navigate('/dashboard');
  };

  return (
    <AppTheme>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="fixed" color="default" elevation={0}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>Create Quiz</Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          <Container maxWidth="md">
            <Paper sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Typography variant="h5">Quiz Information</Typography>
                
                <TextField
                  label="Quiz Title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  fullWidth
                  required
                />
                
                <TextField
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  fullWidth
                  multiline
                  rows={3}
                />
                
                <TextField
                  label="Skill Domain"
                  name="domain"
                  value={formData.domain}
                  onChange={handleChange}
                  placeholder="e.g., Software Testing, UML, Java"
                  fullWidth
                />
                
                <TextField
                  label="Time Limit (minutes)"
                  name="timeLimit"
                  type="number"
                  value={formData.timeLimit}
                  onChange={handleChange}
                  fullWidth
                />

                <Divider />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h5">Questions</Typography>
                  <Button startIcon={<AddIcon />} onClick={addQuestion} variant="outlined">
                    Add Question
                  </Button>
                </Box>

                {questions.map((q, qIndex) => (
                  <Paper key={qIndex} sx={{ p: 2, bgcolor: 'action.hover' }}>
                    <Stack spacing={2}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="subtitle1">Question {qIndex + 1}</Typography>
                        {questions.length > 1 && (
                          <IconButton size="small" onClick={() => removeQuestion(qIndex)}>
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </Box>
                      
                      <TextField
                        label="Question Text"
                        value={q.text}
                        onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)}
                        fullWidth
                        multiline
                        rows={2}
                        required
                      />
                      
                      <FormControl fullWidth>
                        <InputLabel>Question Type</InputLabel>
                        <Select
                          value={q.type}
                          label="Question Type"
                          onChange={(e) => handleQuestionChange(qIndex, 'type', e.target.value)}
                        >
                          <MenuItem value="MULTIPLE_CHOICE">Multiple Choice</MenuItem>
                          <MenuItem value="TRUE_FALSE">True/False</MenuItem>
                          <MenuItem value="SHORT_ANSWER">Short Answer</MenuItem>
                          <MenuItem value="CODE_SNIPPET">Code Snippet</MenuItem>
                        </Select>
                      </FormControl>
                      
                      {q.type === 'MULTIPLE_CHOICE' && (
                        <Box>
                          <Typography variant="subtitle2" gutterBottom>Options</Typography>
                          {q.options.map((opt, oIndex) => (
                            <TextField
                              key={oIndex}
                              label={`Option ${oIndex + 1}`}
                              value={opt}
                              onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                              fullWidth
                              size="small"
                              sx={{ mb: 1 }}
                            />
                          ))}
                        </Box>
                      )}
                      
                      <TextField
                        label="Correct Answer"
                        value={q.correctAnswer}
                        onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                        fullWidth
                        placeholder={q.type === 'MULTIPLE_CHOICE' ? 'e.g., B or Option 2' : 'Enter correct answer'}
                        required
                      />
                    </Stack>
                  </Paper>
                ))}

                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSubmit}
                    fullWidth
                  >
                    Create Quiz
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => navigate(-1)}
                    fullWidth
                  >
                    Cancel
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default CreateQuiz;
