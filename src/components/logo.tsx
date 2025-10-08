
import Link from 'next/link';
import { Music2 } from 'lucide-react';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="PlayBeats Home">
      <div className="bg-primary p-1.5 rounded-lg">
        <Music2 className="h-5 w-5 text-primary-foreground" />
      </div>
      <div className="flex flex-col">
        <h1 className="text-xl font-bold text-foreground group-data-[collapsible=icon]:hidden">PlayBeats</h1>
      </div>
    </Link>
  );
}
