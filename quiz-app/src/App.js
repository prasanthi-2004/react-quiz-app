import React, { useState, useEffect } from "react";

import "./App.css";

import Auth from "./Auth";

import { supabase } from "./supabase";

function App() {

  const [user, setUser] = useState(null);

  const [darkMode, setDarkMode] = useState(false);

  const [questions, setQuestions] = useState([]);

  const [loading, setLoading] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("");

  const [difficulty, setDifficulty] = useState("");

  const [timerValue, setTimerValue] = useState(10);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [score, setScore] = useState(0);

  const [highScore, setHighScore] = useState(
    localStorage.getItem("highScore") || 0
  );

  const [showResult, setShowResult] = useState(false);

  const [selectedAnswer, setSelectedAnswer] = useState("");

  const [timeLeft, setTimeLeft] = useState(10);

  const categoryMap = {
    Python: 18,
    React: 18,
    SQL: 18
  };

  useEffect(() => {

    if (!selectedCategory || !difficulty || showResult) return;

    if (timeLeft === 0) {
      moveToNextQuestion();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);

  }, [timeLeft, showResult, selectedCategory, difficulty]);

  const fetchQuestions = async (category) => {

    setLoading(true);

    try {

      const response = await fetch(
        `https://opentdb.com/api.php?amount=5&category=${categoryMap[category]}&type=multiple`
      );

      const data = await response.json();

      const formattedQuestions = data.results.map((item) => {

        const options = [
          ...item.incorrect_answers,
          item.correct_answer
        ];

        options.sort(() => Math.random() - 0.5);

        return {
          question: item.question,
          options: options,
          answer: item.correct_answer
        };
      });

      setQuestions(formattedQuestions);

    }
    catch (error) {
      console.log("Error fetching questions");
    }

    setLoading(false);
  };

  // SAVE SCORE TO SUPABASE
  const saveScore = async () => {

    if (!user) return;

    await supabase
      .from("leaderboard")
      .insert([
        {
          email: user.email,
          score: score
        }
      ]);
  };

  const moveToNextQuestion = async () => {

    const nextQuestion = currentQuestion + 1;

    if (nextQuestion < questions.length) {

      setCurrentQuestion(nextQuestion);

      setSelectedAnswer("");

      setTimeLeft(timerValue);

    }
    else {

      await saveScore();

      setShowResult(true);

      if (score > highScore) {

        localStorage.setItem("highScore", score);

        setHighScore(score);
      }
    }
  };

  const handleAnswer = (option) => {

    setSelectedAnswer(option);

    if (option === questions[currentQuestion].answer) {

      setScore((prevScore) => prevScore + 1);
    }

    setTimeout(() => {

      moveToNextQuestion();

    }, 1000);
  };

  const selectDifficulty = (level) => {

    setDifficulty(level);

    if (level === "Easy") {

      setTimerValue(15);

      setTimeLeft(15);

    }
    else if (level === "Medium") {

      setTimerValue(10);

      setTimeLeft(10);

    }
    else {

      setTimerValue(5);

      setTimeLeft(5);
    }
  };

  const startCategoryQuiz = async (category) => {

    setSelectedCategory(category);

    await fetchQuestions(category);
  };

  const restartQuiz = () => {

    setCurrentQuestion(0);

    setScore(0);

    setShowResult(false);

    setSelectedAnswer("");

    setSelectedCategory("");

    setDifficulty("");

    setQuestions([]);

    setTimeLeft(10);
  };

  const progressPercentage =
    questions.length > 0
      ? ((currentQuestion + 1) / questions.length) * 100
      : 0;

  return (

    <div className={darkMode ? "app dark" : "app"}>

      <h1>Advanced Online Quiz App</h1>

      {
        !user ? (

          <Auth setUser={setUser} />

        ) : (

          <>

            <button
              className="theme-btn"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
            </button>

            <button
              className="theme-btn"
              onClick={async () => {

                await supabase.auth.signOut();

                setUser(null);
              }}
            >
              Logout
            </button>

            <div className="quiz-box">

              {
                !selectedCategory ? (

                  <div>

                    <h2>Select Quiz Category</h2>

                    <button
                      className="option-btn"
                      onClick={() => startCategoryQuiz("Python")}
                    >
                      Python Quiz
                    </button>

                    <button
                      className="option-btn"
                      onClick={() => startCategoryQuiz("React")}
                    >
                      React Quiz
                    </button>

                    <button
                      className="option-btn"
                      onClick={() => startCategoryQuiz("SQL")}
                    >
                      SQL Quiz
                    </button>

                  </div>

                ) : loading ? (

                  <h2>Loading Questions...</h2>

                ) : !difficulty ? (

                  <div>

                    <h2>Select Difficulty Level</h2>

                    <button
                      className="option-btn"
                      onClick={() => selectDifficulty("Easy")}
                    >
                      Easy
                    </button>

                    <button
                      className="option-btn"
                      onClick={() => selectDifficulty("Medium")}
                    >
                      Medium
                    </button>

                    <button
                      className="option-btn"
                      onClick={() => selectDifficulty("Hard")}
                    >
                      Hard
                    </button>

                  </div>

                ) : showResult ? (

                  <div>

                    <h2>Quiz Finished 🎉</h2>

                    <h3>
                      Your Score: {score} / {questions.length}
                    </h3>

                    <h3>
                      High Score: {highScore}
                    </h3>

                    <button
                      className="restart-btn"
                      onClick={restartQuiz}
                    >
                      Restart Quiz
                    </button>

                  </div>

                ) : (

                  <div>

                    <div className="progress-bar">

                      <div
                        className="progress"
                        style={{
                          width: `${progressPercentage}%`
                        }}
                      ></div>

                    </div>

                    <div className="timer">
                      Time Left: {timeLeft}s
                    </div>

                    <h2>
                      Question {currentQuestion + 1}
                    </h2>

                    <p
                      dangerouslySetInnerHTML={{
                        __html:
                          questions[currentQuestion]?.question
                      }}
                    ></p>

                    {
                      questions[currentQuestion]?.options.map(
                        (option, index) => {

                          let buttonClass = "option-btn";

                          if (selectedAnswer) {

                            if (
                              option ===
                              questions[currentQuestion].answer
                            ) {

                              buttonClass += " correct";
                            }
                            else if (
                              option === selectedAnswer
                            ) {

                              buttonClass += " wrong";
                            }
                          }

                          return (

                            <div key={index}>

                              <button
                                className={buttonClass}
                                onClick={() => handleAnswer(option)}
                                disabled={selectedAnswer}
                                dangerouslySetInnerHTML={{
                                  __html: option
                                }}
                              >
                              </button>

                            </div>
                          );
                        }
                      )
                    }

                  </div>
                )
              }

            </div>

          </>
        )
      }

    </div>
  );
}

export default App;