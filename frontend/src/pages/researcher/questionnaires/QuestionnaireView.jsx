import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Container, Paper, Typography, Button, Card, CardContent,
  Chip, Stack, Divider, CircularProgress, Alert, IconButton
} from '@mui/material';
import {
  Edit as EditIcon, Delete as DeleteIcon, ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon, Cancel as CancelIcon,
  PowerSettingsNew as PowerIcon
} from '@mui/icons-material';
import { questionnaireService } from '../../../services/questionnaireService';

const QuestionnaireView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [questionnaire, setQuestionnaire] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuestionnaire();
  }, [id]);

  const loadQuestionnaire = async () => {
    try {
      setLoading(true);
      const response = await questionnaireService.getQuestionnaireById(id);
      setQuestionnaire(response.data);
    } catch (err) {
      setError('Failed to load questionnaire');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async () => {
    try {
      if (questionnaire.isActive) {
        await questionnaireService.deactivateQuestionnaire(id);
      } else {
        await questionnaireService.activateQuestionnaire(id);
      }
      loadQuestionnaire();
    } catch (err) {
      setError('Failed to update questionnaire status');
      console.error(err);
    }
  };

  const getQuestionTypeLabel = (type) => {
    const labels = {
      MULTIPLE_CHOICE: 'Multiple Choice',
      TRUE_FALSE: 'True/False',
      SHORT_ANSWER: 'Short Answer'
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (!questionnaire) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Questionnaire not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/researcher/questionnaires')}
          sx={{ mb: 2 }}
        >
          Back to Questionnaires
        </Button>
        
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              {questionnaire.title}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip
                label={questionnaire.type === 'COMPETENCY' ? 'Competency' : 'Background'}
                color={questionnaire.type === 'COMPETENCY' ? 'primary' : 'secondary'}
                size="small"
              />
              <Chip
                label={questionnaire.isActive ? 'Active' : 'Inactive'}
                color={questionnaire.isActive ? 'success' : 'default'}
                size="small"
              />
              <Chip label={`Version ${questionnaire.version}`} size="small" variant="outlined" />
            </Stack>
          </Box>
          
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<PowerIcon />}
              onClick={handleToggleActive}
              color={questionnaire.isActive ? 'error' : 'success'}
            >
              {questionnaire.isActive ? 'Deactivate' : 'Activate'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/researcher/questionnaires/${id}/edit`)}
            >
              Edit
            </Button>
          </Stack>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Basic Information */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, border: 1, borderColor: 'divider' }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Information
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        {questionnaire.description && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              Description
            </Typography>
            <Typography variant="body1">{questionnaire.description}</Typography>
          </Box>
        )}
        
        <Stack direction="row" spacing={4}>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              Questions
            </Typography>
            <Typography variant="h6">{questionnaire.questionCount}</Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              Created
            </Typography>
            <Typography variant="body1">
              {new Date(questionnaire.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              Last Updated
            </Typography>
            <Typography variant="body1">
              {new Date(questionnaire.updatedAt).toLocaleDateString()}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* Questions */}
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Questions ({questionnaire.questions?.length || 0})
      </Typography>
      
      <Stack spacing={2}>
        {questionnaire.questions?.map((question, index) => (
          <Card key={question.id} elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Question {index + 1}
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Chip label={getQuestionTypeLabel(question.type)} size="small" />
                  <Chip label={`${question.points} point${question.points !== 1 ? 's' : ''}`} size="small" variant="outlined" />
                </Stack>
              </Stack>
              
              <Typography variant="body1" sx={{ mb: 2 }}>
                {question.questionText}
              </Typography>
              
              {/* Options for MCQ and True/False */}
              {(question.type === 'MULTIPLE_CHOICE' || question.type === 'TRUE_FALSE') && (
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ mb: 1 }}>
                    Options:
                  </Typography>
                  <Stack spacing={1}>
                    {question.options?.map((option, optIndex) => (
                      <Box
                        key={optIndex}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          p: 1.5,
                          borderRadius: 1,
                          bgcolor: option.isCorrect ? 'success.50' : 'grey.50',
                          border: 1,
                          borderColor: option.isCorrect ? 'success.main' : 'divider'
                        }}
                      >
                        {option.isCorrect ? (
                          <CheckCircleIcon color="success" fontSize="small" />
                        ) : (
                          <CancelIcon color="disabled" fontSize="small" />
                        )}
                        <Typography variant="body2">
                          {option.optionText}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}
              
              {/* Correct Answer for Short Answer */}
              {question.type === 'SHORT_ANSWER' && question.correctAnswer && (
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ mb: 1 }}>
                    Correct Answer:
                  </Typography>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 1,
                      bgcolor: 'success.50',
                      border: 1,
                      borderColor: 'success.main'
                    }}
                  >
                    <Typography variant="body2">{question.correctAnswer}</Typography>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Container>
  );
};

export default QuestionnaireView;
