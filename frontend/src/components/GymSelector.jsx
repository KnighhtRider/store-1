import useGymStore from '../store/gymStore';

export default function GymSelector() {
  const { gyms, selectedGymId, selectGym } = useGymStore();

  if (gyms.length === 0) {
    return (
      <div className="gym-selector-skeleton">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="gym-tab-skeleton" />
        ))}
      </div>
    );
  }

  return (
    <div className="gym-selector">
      {gyms.map((gym) => (
        <button
          key={gym.id}
          className={`gym-tab ${selectedGymId === gym.id ? 'active' : ''}`}
          onClick={() => selectGym(gym.id)}
        >
          <span className="gym-tab-name">{gym.name.replace('WTF Gyms - ', '')}</span>
          <span className="gym-tab-city">{gym.city}</span>
        </button>
      ))}
    </div>
  );
}
