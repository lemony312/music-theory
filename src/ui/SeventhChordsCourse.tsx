'use client';

const COURSE_URL = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/courses/seventh-chords.html`;

export default function SeventhChordsCourse() {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Seventh chords: tension &amp; resolution — a self-paced course with audio.</span>
        <a href={COURSE_URL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          Open full screen ↗
        </a>
      </div>
      <iframe
        src={COURSE_URL}
        title="Seventh Chords: Tension & Resolution"
        className="w-full rounded border border-gray-300"
        style={{ height: '80vh' }}
      />
    </div>
  );
}
