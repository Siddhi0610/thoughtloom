import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CapturePage from './pages/CapturePage';
import MyBucketsPage from './pages/MyBucketsPage';
import BucketDetailPage from './pages/BucketDetailPage';
import { initialBuckets, sampleNotes } from './data/mockData';


export default function App() {
  const [activeTab, setActiveTab] = useState('capture');
  const [buckets, setBuckets] = useState(initialBuckets);
  const [notes, setNotes] = useState(sampleNotes);
  const [detailView, setDetailView] = useState(null); // { bucket, subBucketId }

  const handleSaveThought = (newNote) => {
    setNotes([newNote, ...notes]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3EE] text-[#242529]">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onResetDetail={() => setDetailView(null)}
      />

      <main className="flex-1">
        {activeTab === 'capture' && <CapturePage onSaveThought={handleSaveThought} />}

        {activeTab === 'buckets' && !detailView && (
          <MyBucketsPage
            buckets={buckets}
            setBuckets={setBuckets}
            onOpenBucketDetail={(bucket, subBucketId) =>
              setDetailView({ bucket, subBucketId })
            }
          />
        )}

        {activeTab === 'buckets' && detailView && (
          <BucketDetailPage
            bucket={detailView.bucket}
            initialSubBucketId={detailView.subBucketId}
            notes={notes}
            onBack={() => setDetailView(null)}
            onGoToCapture={() => {
              setDetailView(null);
              setActiveTab('capture');
            }}
          />
        )}

        {activeTab === 'thoughts' && (
          <BucketDetailPage
            bucket={buckets[1]}
            initialSubBucketId="all"
            notes={notes}
            onBack={() => setActiveTab('buckets')}
            onGoToCapture={() => setActiveTab('capture')}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}