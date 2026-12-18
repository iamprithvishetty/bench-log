import React from 'react';
import { invoke } from '@forge/bridge';

export default function Panel() {
  const [runs, setRuns] = React.useState([]);
  React.useEffect(() => {
    invoke('bench.runs', {}).then((r) => setRuns(r || []));
  }, []);
  if (!runs.length) return <p>No bench runs recorded for this board yet.</p>;
  return (
    <table>
      <thead>
        <tr><th>Test</th><th>Firmware</th><th>Serial</th><th>Verdict</th></tr>
      </thead>
      <tbody>
        {runs.map((r) => (
          <tr key={r.id}>
            <td>{r.test}</td><td>{r.firmware}</td><td>{r.serial}</td>
            <td style={{ color: r.verdict === 'pass' ? 'green' : 'crimson' }}>{r.verdict}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
