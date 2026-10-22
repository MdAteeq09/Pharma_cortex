import { MedicineFinder } from '@/components/MedicineFinder';

export default function ChatPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50/30">
      <div className="flex-1 p-4 lg:p-8">
        <MedicineFinder />
      </div>
    </div>
  );
}