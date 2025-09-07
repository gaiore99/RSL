import Head from 'next/head';
import useSWR from 'swr';
import { mergePoints, type ScoredPlayer } from '../lib/bonus';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function Home(){
  const { data, error, isLoading } = useSWR('/api/live', fetcher, { refreshInterval: 10000 });
  const players: ScoredPlayer[] = data ? mergePoints(data.players) : [];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 px-4 py-6">
      <Head>
        <title>دوري العباقرة • RSL Fantasy Live</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <header className="max-w-5xl mx-auto mb-6">
        <h1 className="text-3xl font-bold">دوري العباقرة</h1>
        <p className="text-sm text-slate-400">by gaiore</p>
      </header>

      <main className="max-w-5xl mx-auto">
        <section className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4 mb-6">
          <h2 className="text-xl font-semibold mb-2">الحالة المباشرة</h2>
          {isLoading && <p>جاري جلب البيانات…</p>}
          {error && <p className="text-rose-400">تعذَّر التحديث. تأكد من /api/live.</p>}
          {data && (
            <div className="text-slate-300 text-sm">المباراة: {data.matchId} • الدقيقة: {data.minute}ʼ • الحالة: {data.status}</div>
          )}
        </section>

        <section className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4">
          <h2 className="text-xl font-semibold mb-4">النقاط (مباشر)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-slate-400">
                <tr>
                  <th className="text-right p-2">#</th>
                  <th className="text-right p-2">اللاعب</th>
                  <th className="text-right p-2">الفريق</th>
                  <th className="text-right p-2">المؤشر</th>
                  <th className="text-right p-2">بونص</th>
                  <th className="text-right p-2">إجمالي</th>
                  <th className="text-right p-2">تفاصيل</th>
                </tr>
              </thead>
              <tbody>
                {players.map((p, i) => (
                  <tr key={p.id} className="border-t border-slate-700 hover:bg-slate-800/50">
                    <td className="p-2">{i+1}</td>
                    <td className="p-2 font-medium">{p.name}{p.motm ? ' ⭐️' : ''}</td>
                    <td className="p-2">{p.team}</td>
                    <td className="p-2">{p.splIndex.toFixed(1)}</td>
                    <td className="p-2">+{p.bonus}</td>
                    <td className="p-2 font-semibold">{p.points}</td>
                    <td className="p-2">
                      <details>
                        <summary className="cursor-pointer text-slate-300">مصادر النقاط</summary>
                        <pre className="whitespace-pre-wrap text-slate-400 text-xs mt-2">{JSON.stringify(p.events || {}, null, 2)}</pre>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <style jsx global>{`
        *{font-family: system-ui, -apple-system, Segoe UI, Roboto, Noto Sans, Arial}
      `}</style>
    </div>
  );
}
