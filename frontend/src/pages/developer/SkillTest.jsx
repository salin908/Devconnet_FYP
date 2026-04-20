import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { skillApi } from '../../api';

const SkillTest = () => {
    const navigate = useNavigate();
    const [technologies, setTechnologies] = useState([]);
    const [selectedTech, setSelectedTech] = useState('');
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [testState, setTestState] = useState('select'); // select, taking, result
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetchTechs = async () => {
            try {
                const res = await skillApi.getTechnologies();
                setTechnologies(res.technologies || []);
            } catch (err) {
                console.error("Failed to fetch available technologies");
            } finally {
                setLoading(false);
            }
        };
        fetchTechs();
    }, []);

    const handleStartTest = async () => {
        if (!selectedTech) return;
        setLoading(true);
        try {
            const res = await skillApi.getTestQuestions(selectedTech);
            setQuestions(res.questions);
            setTestState('taking');
        } catch (err) {
            console.error("Failed to load questions", err);
            alert("Failed to start test. You may have already taken it or need KYC.");
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (questionId, selectedOption) => {
        setAnswers({
            ...answers,
            [questionId]: selectedOption
        });
    };

    const handleSubmit = async () => {
        if (Object.keys(answers).length < questions.length) {
            if (!window.confirm('You have unanswered questions. Submit anyway?')) {
                return;
            }
        }

        setSubmitting(true);
        try {
            // Map to an array of integers representing the chosen option for each question to match backend expectation
            const formattedAnswers = questions.map(q => answers[q.id] !== undefined ? answers[q.id] : -1);

            const res = await skillApi.submitTest({
                technology: selectedTech,
                answers: formattedAnswers
            });

            setResult(res.result);
            setTestState('result');
        } catch (err) {
            console.error("Failed to submit test", err);
            alert("Failed to submit test results.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Developer Verification</h1>

                {loading && testState === 'select' ? (
                    <div className="flex justify-center p-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : testState === 'select' ? (
                    <div className="card">
                        <h2 className="text-xl font-semibold mb-4">Select a Skill Test</h2>
                        <p className="text-gray-600 mb-6">Choose a technology to verify your skills. You must pass at least one test to accept jobs on the platform. Passing score is 70%.</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {technologies.map((tech) => (
                                <button
                                    key={tech}
                                    onClick={() => setSelectedTech(tech)}
                                    className={`p-4 border-2 rounded-lg text-left transition-colors ${selectedTech === tech ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'}`}
                                >
                                    <div className="font-bold text-lg text-gray-800">{tech}</div>
                                    <div className="text-sm text-gray-500 mt-1">10 Multiple Choice Questions</div>
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={handleStartTest}
                                disabled={!selectedTech}
                                className="btn-primary disabled:opacity-50"
                            >
                                Start Verification Test
                            </button>
                        </div>
                    </div>
                ) : testState === 'taking' ? (
                    <div className="space-y-6">
                        <div className="card sticky top-0 z-10 shadow-sm border-b">
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-bold text-gray-800">{selectedTech} Assessment</h2>
                                <div className="text-sm font-medium bg-gray-100 px-3 py-1 rounded-full">
                                    {Object.keys(answers).length} of {questions.length} Answered
                                </div>
                            </div>
                        </div>

                        {questions.map((q, qIndex) => (
                            <div key={q.id} className="card">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    {qIndex + 1}. {q.question}
                                </h3>
                                <div className="space-y-3">
                                    {q.options.map((opt, optIndex) => (
                                        <label
                                            key={optIndex}
                                            className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${answers[q.id] === optIndex ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'}`}
                                        >
                                            <input
                                                type="radio"
                                                name={`q_${q.id}`}
                                                value={optIndex}
                                                checked={answers[q.id] === optIndex}
                                                onChange={() => handleAnswer(q.id, optIndex)}
                                                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                                            />
                                            <span className="ml-3 block text-sm font-medium text-gray-700">
                                                {opt}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <div className="flex justify-end pt-4 pb-12">
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="btn-primary"
                            >
                                {submitting ? 'Evaluating...' : 'Submit Final Answers'}
                            </button>
                        </div>
                    </div>
                ) : testState === 'result' ? (
                    <div className="card text-center py-12">
                        <div className={`mx-auto h-24 w-24 rounded-full flex items-center justify-center mb-6 ${result.passed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {result.passed ? (
                                <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            ) : (
                                <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            )}
                        </div>

                        <h2 className="text-3xl font-bold text-gray-900 mb-2">
                            {result.passed ? 'Verification Passed!' : 'Verification Failed'}
                        </h2>
                        <p className="text-xl text-gray-600 mb-6">
                            You scored <span className="font-bold">{result.score}%</span> on the {result.technology} test.
                        </p>

                        <div className="flex justify-center space-x-4">
                            <button
                                onClick={() => navigate('/dashboard/developer')}
                                className="btn-primary"
                            >
                                Return to Dashboard
                            </button>
                            {!result.passed && (
                                <button
                                    onClick={() => {
                                        setTestState('select');
                                        setSelectedTech('');
                                        setAnswers({});
                                        setResult(null);
                                    }}
                                    className="btn-secondary"
                                >
                                    Try Another Test
                                </button>
                            )}
                        </div>
                    </div>
                ) : null}
            </div>
        </DashboardLayout>
    );
};

export default SkillTest;
