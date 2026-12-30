import { useAuth } from '../auth.jsx'

// What each role will be able to do. Replace each item with a link to its
// page as you build it.
const SECTIONS = {
  victim: {
    title: 'Your case',
    items: [
      ['Report an incident', 'Describe what happened and when.'],
      ['Evidence vault', 'Store screenshots, documents and logs.'],
      ['Find a lawyer', 'Browse verified lawyers and book a consultation.'],
    ],
  },
  lawyer: {
    title: 'Your clients',
    items: [
      ['Consultation requests', 'Accept or decline new requests.'],
      ['Active cases', 'Read reports and reply to clients.'],
      ['Your profile', 'Add your specialization and licence details.'],
    ],
  },
  admin: {
    title: 'Administration',
    items: [
      ['Users', 'View, activate and deactivate accounts.'],
      ['Lawyer verification', 'Check and approve new lawyers.'],
      ['Audit log', 'See who accessed evidence and when.'],
    ],
  },
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const section = SECTIONS[user.role]

  return (
    <>
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4">
          <p className="font-medium text-teal-800">Cybercrime Legal Assistance &amp; Evidence</p>
          <button
            onClick={logout}
            className="shrink-0 rounded-md border border-stone-400 px-4 py-2 hover:bg-stone-100"
          >
            Log out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-semibold">{section.title}</h1>
        <p className="mt-2 text-stone-600">Logged in as {user.name} ({user.role})</p>
        <ul className="mt-8 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {section.items.map(([name, note]) => (
            <li key={name} className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="font-medium">{name}</p>
                <p className="text-stone-600">{note}</p>
              </div>
              <span className="shrink-0 text-sm text-stone-600">Not built yet</span>
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}
