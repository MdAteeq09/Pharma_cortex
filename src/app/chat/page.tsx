import { MedicineFinder } from '@/components/MedicineFinder';

export default function ChatPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f8fafc]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-6">
        <MedicineFinder />
      </div>
    </div>
  );
}
