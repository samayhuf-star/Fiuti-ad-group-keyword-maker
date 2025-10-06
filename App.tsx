
import React, { useState, useCallback } from 'react';
import { AdGroupKeywordPair, MatchType } from './types';
import { GENERATE_ICON, DOWNLOAD_ICON, TRASH_ICON } from './constants';

// --- Helper Components (defined outside main App to prevent re-creation on re-render) ---

const Header: React.FC = () => (
  <header className="bg-slate-800/50 backdrop-blur-sm shadow-lg p-4 sticky top-0 z-10">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-sky-400 tracking-tight">Google Ads Ad Group & Keyword Generator</h1>
      <p className="text-slate-400 mt-1">Quickly build keyword lists from two columns of text.</p>
    </div>
  </header>
);

interface InputColumnProps {
  id: string;
  title: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
}

const InputColumn: React.FC<InputColumnProps> = ({ id, title, value, onChange, placeholder }) => (
  <div className="flex flex-col space-y-2 flex-1 min-w-[280px]">
    <label htmlFor={id} className="font-semibold text-slate-300">{title}</label>
    <textarea
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={10}
      className="p-3 bg-slate-900 border border-slate-700 rounded-md text-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow duration-200"
    />
  </div>
);

interface ResultsDisplayProps {
  results: AdGroupKeywordPair[];
  onExport: () => void;
  onClear: () => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, onExport, onClear }) => {
  if (results.length === 0) {
    return (
      <div className="mt-8 bg-slate-800 rounded-lg p-8 text-center text-slate-400 border border-dashed border-slate-700">
        <p>Your generated ad groups and keywords will appear here.</p>
      </div>
    );
  }

  return (
    <div className="mt-8 bg-slate-800 rounded-lg shadow-lg overflow-hidden border border-slate-700">
      <div className="p-6 flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-200">Generated Results ({results.length})</h3>
        <div className="flex items-center space-x-3">
            <button
              onClick={onClear}
              className="flex items-center justify-center px-4 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-red-500"
            >
              {TRASH_ICON} Clear
            </button>
            <button
              onClick={onExport}
              className="flex items-center justify-center px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-green-500"
            >
              {DOWNLOAD_ICON} Export to CSV
            </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-900/50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Ad Group</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Keyword</th>
            </tr>
          </thead>
          <tbody className="bg-slate-800 divide-y divide-slate-700">
            {results.map((pair) => (
              <tr key={pair.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{pair.adGroup}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{pair.keyword}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};


// --- Main App Component ---

function App() {
  const [column1, setColumn1] = useState<string>('');
  const [column2, setColumn2] = useState<string>('');
  const [results, setResults] = useState<AdGroupKeywordPair[]>([]);
  const [campaignName, setCampaignName] = useState<string>('My New Campaign');
  const [matchType, setMatchType] = useState<MatchType>(MatchType.Phrase);

  const handleGenerate = useCallback(() => {
    const list1 = column1.split('\n').map(s => s.trim()).filter(Boolean);
    const list2 = column2.split('\n').map(s => s.trim()).filter(Boolean);
    
    if (list1.length === 0 || list2.length === 0) {
      alert("Please provide keywords in both columns.");
      return;
    }

    const newResults: AdGroupKeywordPair[] = [];
    let idCounter = 0;
    list1.forEach(item1 => {
      list2.forEach(item2 => {
        const combined = `${item1} ${item2}`;
        newResults.push({
          id: idCounter++,
          adGroup: combined,
          keyword: combined,
        });
      });
    });

    setResults(newResults);
  }, [column1, column2]);

  const escapeCsvField = (field: string): string => `"${field.replace(/"/g, '""')}"`;

  const handleExportCsv = useCallback(() => {
    if (results.length === 0) return;

    const headers = ['Campaign', 'Ad Group', 'Keyword', 'Criterion Type'];
    const csvHeaders = headers.map(escapeCsvField).join(',');

    const csvRows = results.map(pair => 
      [
        escapeCsvField(campaignName),
        escapeCsvField(pair.adGroup),
        escapeCsvField(pair.keyword),
        escapeCsvField(matchType)
      ].join(',')
    );

    const csvContent = [csvHeaders, ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'google-ads-export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [results, campaignName, matchType]);

  const handleClearResults = () => {
    setResults([]);
  }

  return (
    <div className="min-h-screen text-white font-sans">
      <Header />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        
        <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-lg p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
             <div className="md:col-span-1">
                <label htmlFor="campaignName" className="block text-sm font-medium text-slate-300 mb-1">Campaign Name</label>
                <input
                  type="text"
                  id="campaignName"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="w-full p-2 bg-slate-900 border border-slate-700 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow"
                />
              </div>
              <div className="md:col-span-1">
                <label htmlFor="matchType" className="block text-sm font-medium text-slate-300 mb-1">Keyword Match Type</label>
                <select
                  id="matchType"
                  value={matchType}
                  onChange={(e) => setMatchType(e.target.value as MatchType)}
                  className="w-full p-2 bg-slate-900 border border-slate-700 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow"
                >
                  <option value={MatchType.Broad}>Broad Match</option>
                  <option value={MatchType.Phrase}>Phrase Match</option>
                  <option value={MatchType.Exact}>Exact Match</option>
                </select>
              </div>
            <div className="md:col-span-1">
                <button
                    onClick={handleGenerate}
                    className="w-full flex items-center justify-center px-6 py-2 bg-sky-600 text-white font-bold rounded-md hover:bg-sky-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500"
                >
                    {GENERATE_ICON} Generate
                </button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col md:flex-row gap-8">
          <InputColumn
            id="column1"
            title="Column 1"
            value={column1}
            onChange={(e) => setColumn1(e.target.value)}
            placeholder="buy&#10;best&#10;cheap"
          />
          <InputColumn
            id="column2"
            title="Column 2"
            value={column2}
            onChange={(e) => setColumn2(e.target.value)}
            placeholder="running shoes&#10;sports shoes&#10;sneakers"
          />
        </div>

        <ResultsDisplay results={results} onExport={handleExportCsv} onClear={handleClearResults} />
      </main>
    </div>
  );
}

export default App;
