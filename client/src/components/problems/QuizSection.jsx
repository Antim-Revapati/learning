import { useState } from 'react';
import api from '../../utils/api';
import { Brain, Check, X, Sparkles, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import './AiSection.css';

const typeLabels = { mcq: 'Multiple Choice', fill_blank: 'Fill in the Blank', complexity: 'Complexity Check' };

const QuizQuestion = ({ question, index }) => {
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [customAnswer, setCustomAnswer] = useState('');

  const submit = async (answer) => {
    const ans = answer || customAnswer;
    if (!ans) return toast.error('Enter an answer');
    setLoading(true);
    try {
      const res = await api.post(`/quiz/${question.id}/submit`, { answer: ans });
      setResult(res.data);
      setSelected(ans);
    } catch {
      toast.error('Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelected(null);
    setResult(null);
    setCustomAnswer('');
  };

  const options = question.options ? (typeof question.options === 'string' ? JSON.parse(question.options) : question.options) : null;

  return (
    <div className={`quiz-question ${result ? (result.is_correct ? 'correct' : 'incorrect') : ''}`}>
      <div className="quiz-q-header">
        <span className="quiz-type-badge">{typeLabels[question.type]}</span>
        <span className="quiz-index">Q{index + 1}</span>
        {result && (
          <button className="btn btn-ghost btn-icon" onClick={reset}><RotateCcw size={13} /></button>
        )}
      </div>

      <pre className="quiz-question-text">{question.question}</pre>

      {options ? (
        <div className="quiz-options">
          {options.map((opt, i) => {
            const letter = opt.charAt(0);
            const isSelected = selected === letter;
            const isCorrect = result?.correct_answer === letter;
            return (
              <button
                key={i}
                className={`quiz-option ${isSelected ? 'selected' : ''} ${result && isCorrect ? 'correct' : ''} ${result && isSelected && !result.is_correct ? 'wrong' : ''}`}
                onClick={() => !result && submit(letter)}
                disabled={!!result || loading}
              >
                {result && isCorrect && <Check size={13} />}
                {result && isSelected && !result.is_correct && <X size={13} />}
                {opt}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="quiz-fill">
          <input
            type="text"
            placeholder="Type your answer..."
            value={customAnswer}
            onChange={e => setCustomAnswer(e.target.value)}
            disabled={!!result}
            onKeyDown={e => e.key === 'Enter' && !result && submit()}
          />
          {!result && (
            <button className="btn btn-primary btn-sm" onClick={() => submit()} disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 13, height: 13 }} /> : 'Submit'}
            </button>
          )}
        </div>
      )}

      {result && (
        <div className={`quiz-result ${result.is_correct ? 'correct' : 'incorrect'}`}>
          <div className="quiz-result-header">
            {result.is_correct ? <Check size={14} /> : <X size={14} />}
            <span>{result.is_correct ? 'Correct!' : `Incorrect — Answer: ${result.correct_answer}`}</span>
          </div>
          <p className="quiz-explanation">{result.explanation}</p>
        </div>
      )}
    </div>
  );
};

const QuizSection = ({ problemSlug }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const loadQuiz = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/problems/${problemSlug}/quiz/generate`);
      setQuestions(res.data);
      setLoaded(true);
    } catch {
      toast.error('Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-section-body">
      {!loaded ? (
        <div className="ai-empty">
          <Brain size={20} color="var(--accent)" />
          <p>Test your understanding with MCQ, fill-in-the-blank, and complexity identification questions.</p>
          <button className="btn btn-primary btn-sm" onClick={loadQuiz} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Sparkles size={14} /> Generate Quiz</>}
          </button>
        </div>
      ) : (
        <div className="quiz-list">
          {questions.map((q, i) => (
            <QuizQuestion key={q.id} question={q} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizSection;
