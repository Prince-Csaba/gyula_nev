'use client';

import { useParams } from 'next/navigation';

export default function StoryBox({ story, title, titleColor = "text-sec" }) {
  const params = useParams();
  const language = params?.language || 'hu';
  
  const defaultTitle = language === 'en' ? 'Historical Background' : 'Történelmi háttér';
  
  if (!story) return null;

  return (
    <div className="bg-pri px-4 py-8 rounded-xl mb-8 border border-sec border-opacity-30">
      <div className="flex items-start mb-4">
        <div className="text-4xl mr-4 text-succ">📖</div>
        <div className="flex-1">
          <h2 className={`text-2xl font-bold ${titleColor} mb-4`}>{title || defaultTitle}</h2>
        </div>
      </div>

      <div className="prose prose-lg max-w-none">
        <p className="text-sec leading-relaxed text-[1.2rem] md:text-[1.35rem] font-semibold">
          {story}
        </p>
      </div>
    </div>
  );
}
