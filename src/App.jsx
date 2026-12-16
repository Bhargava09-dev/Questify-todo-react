import { useEffect, useState } from 'react';
import './index.css';

const characters = [
  { name: 'Aria', role: 'The Mage', emoji: '🧙‍♀️', color: '#d9c7ff' },
  { name: 'Leo', role: 'The Knight', emoji: '🛡️', color: '#b8d8ff' },
  { name: 'Mochi', role: 'The Explorer', emoji: '🧝', color: '#bce9bf' },
  { name: 'Luna', role: 'The Archer', emoji: '🏹', color: '#ffd5a4' },
];

const rewards = { Easy: 10, Medium: 25, Hard: 50 };

const seedTasks = [
  {
    id: 1,
    title: 'Complete React practice',
    category: 'Coding',
    difficulty: 'Hard',
    completed: false,
    rewardClaimed: false,
  },
  {
    id: 2,
    title: 'Solve 5 aptitude questions',
    category: 'Study',
    difficulty: 'Medium',
    completed: false,
    rewardClaimed: false,
  },
  {
    id: 3,
    title: 'Go for a morning walk',
    category: 'Fitness',
    difficulty: 'Easy',
    completed: false,
    rewardClaimed: false,
  },
];

const todayKey = () => new Date().toDateString();

function getWeekStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - date.getDay());
  return date.getTime();
}

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('questify-v2-tasks')) || seedTasks;
    } catch {
      return seedTasks;
    }
  });

  const [player, setPlayer] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('questify-v2-player')) || {
          character: 'Aria',
          xp: 0,
          coins: 0,
        }
      );
    } catch {
      return { character: 'Aria', xp: 0, coins: 0 };
    }
  });

  const [taskName, setTaskName] = useState('');
  const [category, setCategory] = useState('Coding');
  const [difficulty, setDifficulty] = useState('Medium');
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState('quests');
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState('');
  const [toastKey, setToastKey] = useState(0);

  useEffect(() => {
    localStorage.setItem('questify-v2-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('questify-v2-player', JSON.stringify(player));
  }, [player]);

  const completed = tasks.filter((t) => t.completed);
  const pending = tasks.filter((t) => !t.completed);
  const today = todayKey();

  const todayCompleted = tasks.filter((t) => t.completedAt === today).length;

  const weeklyCompleted = tasks.filter((t) => {
    return t.completedAt && new Date(t.completedAt).getTime() >= getWeekStart();
  }).length;

  const level = Math.floor(player.xp / 100) + 1;
  const levelXP = player.xp % 100;
  const progress = levelXP;

  const character =
    characters.find((c) => c.name === player.character) || characters[0];

  const bossProgress = Math.min((weeklyCompleted / 10) * 100, 100);
  const bossDefeated = weeklyCompleted >= 10;

  const dailyMissions = [
    {
      name: 'First Steps',
      description: 'Complete 1 quest',
      current: todayCompleted,
      target: 1,
      icon: '🌱',
    },
    {
      name: 'Getting Things Done',
      description: 'Complete 3 quests',
      current: todayCompleted,
      target: 3,
      icon: '⚔️',
    },
    {
      name: 'Treasure Hunter',
      description: 'Earn 50 XP today',
      current: tasks
        .filter((t) => t.completedAt === today)
        .reduce((sum, t) => sum + (t.rewardXP || 0), 0),
      target: 50,
      icon: '💎',
    },
  ];

  function notify(message) {
    setToast(message);
    setToastKey((k) => k + 1);
  }

  function addTask(e) {
    e.preventDefault();
    if (!taskName.trim()) return;

    setTasks((prev) => [
      {
        id: Date.now(),
        title: taskName.trim(),
        category,
        difficulty,
        completed: false,
        rewardClaimed: false,
      },
      ...prev,
    ]);

    setTaskName('');
    setShowForm(false);
    notify('📜 New quest added to your adventure!');
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    if (task.completed) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, completed: false, completedAt: null } : t,
        ),
      );
      notify('Quest reopened. You can try again!');
      return;
    }

    const firstReward = !task.rewardClaimed;
    const earnedXP = firstReward ? rewards[task.difficulty] : 0;
    const earnedCoins = firstReward ? Math.max(1, earnedXP / 5) : 0;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: true,
              rewardClaimed: true,
              completedAt: today,
              rewardXP: earnedXP,
            }
          : t,
      ),
    );

    if (firstReward) {
      setPlayer((prev) => ({
        ...prev,
        xp: prev.xp + earnedXP,
        coins: prev.coins + earnedCoins,
      }));
      notify(`🎉 Quest complete! +${earnedXP} XP and +${earnedCoins} coins!`);
    } else {
      notify('⭐ Quest completed again! No repeat XP reward.');
    }
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    notify('Quest removed from your journal.');
  }

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'Active') return !t.completed;
    if (filter === 'Completed') return t.completed;
    return true;
  });

  const achievements = [
    {
      icon: '🌟',
      name: 'First Adventure',
      desc: 'Complete your first quest',
      unlocked: completed.length >= 1,
    },
    {
      icon: '⚔️',
      name: 'Quest Master',
      desc: 'Complete 10 quests',
      unlocked: completed.length >= 10,
    },
    {
      icon: '💰',
      name: 'Treasure Keeper',
      desc: 'Collect 100 coins',
      unlocked: player.coins >= 100,
    },
    {
      icon: '👑',
      name: 'Legendary Hero',
      desc: 'Reach level 5',
      unlocked: level >= 5,
    },
    {
      icon: '🐉',
      name: 'Dragon Slayer',
      desc: 'Defeat a weekly boss',
      unlocked: bossDefeated,
    },
  ];

  return (
    <div className="game">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-icon">✦</span>
          <span>
            Questify<span className="logo-dot">.</span>
          </span>
        </div>

        <div className="player-mini">
          <div className="mini-avatar" style={{ background: character.color }}>
            {character.emoji}
          </div>
          <div>
            <strong>{character.name}</strong>
            <p>Level {level} Adventurer</p>
          </div>
        </div>

        <div className="side-label">YOUR WORLD</div>

        <button
          className={page === 'quests' ? 'side-link selected' : 'side-link'}
          onClick={() => setPage('quests')}
        >
          <span>📜</span> Quest Journal
        </button>
        <button
          className={page === 'character' ? 'side-link selected' : 'side-link'}
          onClick={() => setPage('character')}
        >
          <span>🧙</span> Characters
        </button>
        <button
          className={
            page === 'achievements' ? 'side-link selected' : 'side-link'
          }
          onClick={() => setPage('achievements')}
        >
          <span>🏆</span> Achievements
        </button>
        <button
          className={
            page === 'leaderboard' ? 'side-link selected' : 'side-link'
          }
          onClick={() => setPage('leaderboard')}
        >
          <span>🥇</span> Leaderboard
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span>🍀 ADVENTURER'S TIP</span>
            <p>
              Every little quest brings you closer to your greatest adventure.
            </p>
          </div>
          <div className="sidebar-footer">MADE FOR YOUR NEXT ADVENTURE ✦</div>
        </div>
      </aside>

      <main className="world">
        <header className="topbar">
          <div>
            <div className="date-label">YOUR ADVENTURE JOURNAL</div>
            <h1>
              {page === 'quests' && 'The Quest Board'}
              {page === 'character' && 'Choose Your Hero'}
              {page === 'achievements' && 'Hall of Legends'}
              {page === 'leaderboard' && 'Heroes Ranking'}
            </h1>
          </div>
          <div className="wallet">
            <span>🪙</span> {player.coins}{' '}
            <span className="wallet-xp">⭐ {player.xp} XP</span>
          </div>
        </header>

        {page === 'quests' && (
          <>
            <section className="welcome-banner">
              <div className="welcome-text">
                <span className="banner-tag">✦ CHAPTER 01 · YOUR JOURNEY</span>
                <h2>
                  Every hero starts
                  <br />
                  with a <em>single quest.</em>
                </h2>
                <p>
                  Hey {character.name}! Your next adventure is waiting. Let's
                  make today count.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="game-button"
                >
                  + Add a new quest <span>→</span>
                </button>
              </div>
              <div
                className="welcome-character"
                style={{ background: character.color }}
              >
                <span>{character.emoji}</span>
                <div className="character-ground" />
                <div className="character-spark">✦</div>
              </div>
              <div className="banner-decoration">✧</div>
            </section>

            <section className="player-progress">
              <div className="progress-avatar">{character.emoji}</div>
              <div className="progress-name">
                <small>YOUR HERO</small>
                <strong>
                  {character.name} · Level {level}
                </strong>
              </div>
              <div className="xp-progress">
                <div className="xp-label">
                  <span>EXPERIENCE</span>
                  <strong>{levelXP} / 100 XP</strong>
                </div>
                <div className="xp-track">
                  <div style={{ width: `${progress}%` }} />
                </div>
              </div>
              <div className="xp-next">{100 - levelXP} XP to next level</div>
            </section>

            <section className="quick-stats">
              <div className="quick-card">
                <span>📜</span>
                <div>
                  <strong>{tasks.length}</strong>
                  <small>Total quests</small>
                </div>
              </div>
              <div className="quick-card">
                <span>✅</span>
                <div>
                  <strong>{completed.length}</strong>
                  <small>Completed</small>
                </div>
              </div>
              <div className="quick-card">
                <span>⏳</span>
                <div>
                  <strong>{pending.length}</strong>
                  <small>Remaining</small>
                </div>
              </div>
              <div className="quick-card">
                <span>🔥</span>
                <div>
                  <strong>{todayCompleted}</strong>
                  <small>Done today</small>
                </div>
              </div>
            </section>

            <section className="game-layout">
              <div className="quest-board">
                <div className="board-heading">
                  <div>
                    <span className="section-kicker">YOUR MISSION LIST</span>
                    <h2>
                      Quest Journal <span>✎</span>
                    </h2>
                  </div>
                  <button
                    className="small-game-button"
                    onClick={() => setShowForm(!showForm)}
                  >
                    + New quest
                  </button>
                </div>

                {showForm && (
                  <form className="quest-form" onSubmit={addTask}>
                    <h3>📜 Write a new quest</h3>
                    <input
                      value={taskName}
                      onChange={(e) => setTaskName(e.target.value)}
                      placeholder="What adventure awaits you?"
                      autoFocus
                      required
                    />
                    <div className="form-row">
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        <option>Coding</option>
                        <option>Study</option>
                        <option>Fitness</option>
                        <option>Personal</option>
                        <option>Work</option>
                      </select>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                      >
                        <option>Easy</option>
                        <option>Medium</option>
                        <option>Hard</option>
                      </select>
                    </div>
                    <button className="game-button">Accept quest →</button>
                  </form>
                )}

                <div className="quest-filters">
                  {['All', 'Active', 'Completed'].map((f) => (
                    <button
                      key={f}
                      className={filter === f ? 'filter-active' : ''}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="quest-list">
                  {filteredTasks.map((task) => (
                    <article
                      className={`quest-row ${task.completed ? 'quest-done' : ''}`}
                      key={task.id}
                    >
                      <button
                        className="quest-check"
                        onClick={() => toggleTask(task.id)}
                      >
                        {task.completed ? '✓' : ''}
                      </button>
                      <div className="quest-description">
                        <strong>{task.title}</strong>
                        <div className="quest-tags">
                          <span>{task.category}</span>
                          <span
                            className={`tag-${task.difficulty.toLowerCase()}`}
                          >
                            {task.difficulty}
                          </span>
                        </div>
                      </div>
                      <div className="quest-xp">
                        +{rewards[task.difficulty]} XP
                      </div>
                      <button
                        className="quest-delete"
                        onClick={() => deleteTask(task.id)}
                      >
                        ×
                      </button>
                    </article>
                  ))}
                  {filteredTasks.length === 0 && (
                    <div className="empty-state">
                      <span>🗺️</span>
                      <h3>Your journal is empty!</h3>
                      <p>Write your next quest and begin the adventure.</p>
                    </div>
                  )}
                </div>
              </div>

              <aside className="game-sidebar">
                <div className="game-panel daily-panel">
                  <span className="section-kicker">YOUR DAILY CHALLENGE</span>
                  <h3>Today's Missions 🌞</h3>
                  {dailyMissions.map((m) => (
                    <div className="daily-mission" key={m.name}>
                      <span className="mission-icon">{m.icon}</span>
                      <div>
                        <strong>{m.name}</strong>
                        <small>{m.description}</small>
                        <div className="mission-track">
                          <div
                            style={{
                              width: `${Math.min(100, (m.current / m.target) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                      <small>
                        {Math.min(m.current, m.target)}/{m.target}
                      </small>
                    </div>
                  ))}
                </div>

                <div className="game-panel boss-panel">
                  <span className="section-kicker">WEEKLY CHALLENGE</span>
                  <div className="boss-title">
                    <div>
                      <h3>
                        {bossDefeated ? 'Boss Defeated!' : 'The Task Dragon'}
                      </h3>
                      <p>
                        {bossDefeated
                          ? 'You saved the kingdom!'
                          : 'Complete 10 quests this week.'}
                      </p>
                    </div>
                    <span className="boss-emoji">
                      {bossDefeated ? '🏆' : '🐉'}
                    </span>
                  </div>
                  <div className="boss-health">
                    <div style={{ width: `${bossProgress}%` }} />
                  </div>
                  <div className="boss-footer">
                    <span>{weeklyCompleted} / 10 quests</span>
                    <strong>{Math.round(bossProgress)}%</strong>
                  </div>
                  <p className="boss-reward">🎁 Reward: 100 bonus coins</p>
                </div>

                <div className="game-panel achievement-preview">
                  <span className="section-kicker">COLLECT YOUR TROPHIES</span>
                  <h3>Latest Achievements</h3>
                  {achievements.slice(0, 3).map((a) => (
                    <div
                      className={`trophy-row ${a.unlocked ? 'trophy-unlocked' : ''}`}
                      key={a.name}
                    >
                      <span>{a.icon}</span>
                      <div>
                        <strong>{a.name}</strong>
                        <small>{a.desc}</small>
                      </div>
                      <span>{a.unlocked ? '✓' : '🔒'}</span>
                    </div>
                  ))}
                  <button
                    className="view-all"
                    onClick={() => setPage('achievements')}
                  >
                    View all achievements →
                  </button>
                </div>
              </aside>
            </section>
          </>
        )}

        {page === 'character' && (
          <section className="other-page">
            <span className="section-kicker">BUILD YOUR IDENTITY</span>
            <h2>Who will you become?</h2>
            <p>Choose your adventurer. Your journey, your character!</p>
            <div className="character-grid">
              {characters.map((c) => (
                <button
                  className={`character-card ${player.character === c.name ? 'character-selected' : ''}`}
                  key={c.name}
                  onClick={() => {
                    setPlayer((p) => ({ ...p, character: c.name }));
                    notify(`${c.name} is now your adventurer!`);
                  }}
                >
                  <div style={{ background: c.color }}>{c.emoji}</div>
                  <h3>{c.name}</h3>
                  <p>{c.role}</p>
                  <span>
                    {player.character === c.name ? '✓ Selected' : 'Choose hero'}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {page === 'achievements' && (
          <section className="other-page">
            <span className="section-kicker">YOUR LEGACY</span>
            <h2>Hall of Legends 🏆</h2>
            <p>Every milestone tells a story of your progress.</p>
            <div className="achievement-grid">
              {achievements.map((a) => (
                <div
                  className={`achievement-card ${a.unlocked ? 'unlocked-card' : ''}`}
                  key={a.name}
                >
                  <span>{a.icon}</span>
                  <h3>{a.name}</h3>
                  <p>{a.desc}</p>
                  <strong>{a.unlocked ? 'UNLOCKED ✓' : 'LOCKED 🔒'}</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'leaderboard' && (
          <section className="other-page">
            <span className="section-kicker">THE KINGDOM'S FINEST</span>
            <h2>Leaderboard 🥇</h2>
            <p>Compare your adventure progress with the kingdom's heroes.</p>
            <div className="leaderboard">
              {[
                { name: 'Eldric', emoji: '🧙‍♂️', xp: 1250 },
                { name: 'Luna', emoji: '🏹', xp: 980 },
                { name: 'Aria', emoji: '🧙‍♀️', xp: 760 },
                {
                  name: 'Your Hero',
                  emoji: character.emoji,
                  xp: player.xp,
                  own: true,
                },
                { name: 'Mochi', emoji: '🧝', xp: 420 },
              ]
                .sort((a, b) => b.xp - a.xp)
                .map((p, i) => (
                  <div
                    className={`leader-row ${p.own ? 'own-rank' : ''}`}
                    key={p.name}
                  >
                    <strong>#{i + 1}</strong>
                    <span>{p.emoji}</span>
                    <div>
                      <b>{p.own ? character.name : p.name}</b>
                      <small>
                        {p.own ? 'Your adventure' : 'Kingdom adventurer'}
                      </small>
                    </div>
                    <strong>{p.xp} XP</strong>
                  </div>
                ))}
            </div>
            <p className="demo-note">
              ✨ Demo leaderboard with sample characters. Online multiplayer
              requires a backend.
            </p>
          </section>
        )}

        <footer className="world-footer">
          <span>QUESTIFY · YOUR ADVENTURE NEVER ENDS</span>
          <span>✦ KEEP MOVING FORWARD ✦</span>
        </footer>
      </main>

      {toast && (
        <div className="toast" key={toastKey}>
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
