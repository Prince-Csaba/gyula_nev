'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslations } from '../../hooks/useTranslations';

export default function FourSelector({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);
  
  // Extract content using the helper function
  const title = getText('title') || 'Kvíz';
  const text = getText('text');
  
  // Handle quiz-specific content
  const answersText = getText('answers');
  const correctAnswer = getText('correctanswer');
  
  // Debug: Log what we're getting
  console.log('FourSelector Debug:', {
    data,
    answersText,
    correctAnswer,
    'data.answers': data.answers,
    'data.correctanswer': data.correctanswer
  });
  
  // Parse answers string into array
  const answers = (answersText && typeof answersText === 'string') ? answersText.split(', ').map(answer => answer.trim()) : [];
  
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
    const correct = answer === correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
  };

  const resetQuiz = () => {
    setSelectedAnswer('');
    setShowResult(false);
    setIsCorrect(false);
  };

  // Check if this is a patara story to show navbar
  const isPatara = collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar');

  return (
    <>
      {/* Patara Navbar - only show for patara stories */}
      {isPatara && (
        <ThemeProvider story="patara">
          <PataraNavbar currentLanguage={language} />
        </ThemeProvider>
      )}
      
      <div className={`min-h-screen flex items-start justify-center p-4 ${isPatara ? '' : 'bg-pri'}`}>
        <div className="max-w-6xl w-full">
          <div className="px-4 py-8 md:p-12">
          
          {/* Title */}
          <h1 className="h1 text-sec">
            {title || 'Kvíz'}
          </h1>          {/* Layered Content Indicator */}
          {data.layered && (
            <div className="bg-blue-100 border border-blue-300 rounded-lg p-3 mb-6">
              <div className="text-blue-800 text-sm font-medium">
                🎯 Layered Content Detected: {data.layered}
              </div>
            </div>
          )}
          
          {/* Main Text */}
          {text && (
            <div className="mb-8">
              <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">
                {text}
              </p>
            </div>
          )}

          {/* Image - if provided in database */}
          {data.image && (
            <div className="mb-8 text-center">
              <div className="relative inline-block max-w-full">
                <Image
                  src={data.image.startsWith('/') ? data.image : `/images/quiz/${data.image}`}
                  alt={title || 'Quiz image'}
                  width={600}
                  height={400}
                  className="rounded-xl shadow-lg object-cover max-w-full h-auto"
                  style={{ maxHeight: '400px' }}
                  onError={(e) => {
                    console.error('4selector image loading error:', e.target.src);
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}

          {/* Story component - render if story field exists */}
          {data.story && (
            <div className="mb-8">
              <StoryBox 
                story={typeof data.story === 'string' ? data.story : data.story?.[language] || ''} 
                title={typeof data.storytitle === 'string' ? data.storytitle : data.storytitle?.[language] || ''} 
              />
            </div>
          )}

          {/* Question */}
          {data.question && (
            <div className="mb-8">
              <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">
                {data.question}
              </p>
            </div>
          )}

          {/* Answer Options */}
          {answers.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 mb-8">
              {answers.map((answer, index) => (
                <button
                  key={index}
                  onClick={() => !showResult && handleAnswerSelect(answer)}
                  disabled={showResult}
                  className={`p-6 rounded-xl border-2 transition-all duration-300 text-left ${
                    showResult
                      ? isCorrect && answer === correctAnswer
                        ? 'success-feedback'
                        : answer === selectedAnswer && !isCorrect
                        ? 'error-feedback'
                        : 'bg-sec bg-opacity-30 border-sec text-pri text-opacity-60'
                      : 'bg-sec bg-opacity-20 border-sec text-pri hover:bg-sec hover:bg-opacity-40 hover:border-sec cursor-pointer'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center mr-4 ${
                      showResult
                        ? isCorrect && answer === correctAnswer
                          ? 'success-feedback-accent'
                          : answer === selectedAnswer && !isCorrect
                          ? 'error-feedback-accent'
                          : 'border-sec'
                        : 'border-sec'
                    }`}>
                      {showResult && isCorrect && answer === correctAnswer && (
                        <span className="text-white font-bold">✓</span>
                      )}
                      {showResult && answer === selectedAnswer && !isCorrect && (
                        <span className="text-white font-bold">✗</span>
                      )}
                      {!showResult && (
                        <span className="text-sec font-bold">{String.fromCharCode(65 + index)}</span>
                      )}
                    </div>
                    <span className="text-lg font-medium">{answer}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            /* Empty Quiz - No answers available */
            <div className="bg-gray-100 border border-gray-300 rounded-xl p-8 mb-8 text-center">
              <div className="text-gray-600 mb-4">
                <div className="text-4xl mb-4">📄</div>
                <p className="text-lg">
                  {language === 'en'
                    ? 'This quiz is currently empty.'
                    : language === 'de'
                      ? 'Dieses Quiz ist derzeit leer.'
                      : 'Ez a kvíz jelenleg üres.'}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {language === 'en'
                    ? 'No answer options available.'
                    : language === 'de'
                      ? 'Keine Antwortoptionen verfügbar.'
                      : 'Nincsenek elérhető válaszlehetségek.'}
                </p>
              </div>
            </div>
          )}

          {/* Result */}
          {showResult && (
            <div className={`p-6 rounded-xl mb-8 border-2 ${
              isCorrect
                ? 'success-feedback'
                : 'error-feedback'
            }`}>
              <div className="text-center">
                <h3 className={`text-2xl font-bold ${
                  isCorrect ? 'success-feedback-title' : 'error-feedback-title'
                }`}>
                  {isCorrect 
                    ? (language === 'en' ? 'Correct answer!' : language === 'de' ? 'Richtige Antwort!' : 'Helyes válasz!') 
                    : (language === 'en' ? 'Wrong answer!' : language === 'de' ? 'Falsche Antwort!' : 'Hibás válasz!')
                  }
                </h3>
                {!isCorrect && (
                  <div>
{/*                     <p className="text-red-200 text-lg mb-4">
                      {language === 'en' 
                        ? 'Try again! Think more carefully about the answer.' 
                        : 'Próbáld újra! Gondolkodj el jobban a válaszon.'
                      }
                    </p> */}
                    <button
                      onClick={resetQuiz}
                      className="mt-4 px-6 py-3 retry-button-soft rounded-xl transition-all duration-200 backdrop-blur-sm"
                    >
                      {language === 'en' ? 'Try again' : language === 'de' ? 'Erneut versuchen' : 'Próbáld újra'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Explanation */}
          {data.explanation && (
            <div className="mb-8">
              <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">
                💡 {data.explanation}
              </p>
            </div>
          )}

          {/* Continue Button */}
          <div className="text-center mb-8">
            {(isCorrect || answers.length === 0) ? (
              <Link
                href={`/${language}/${collection}/${data.order + 1}`}
                className="inline-block px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg font-semibold"
              >
                {language === 'en' ? 'Continue →' : language === 'de' ? 'Weiter →' : 'Tovább →'}
              </Link>
            ) : (
              ""
            )}
          </div>
          
          {/* Page Navigation */}
          <PageNavigation 
            data={data}
            language={language}
            collection={collection}
            showPrevious={true}
            showHome={true}
          />
          
          </div>
        </div>
      </div>
    </>
  );
}
