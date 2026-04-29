import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { 
  ClipboardCheck, 
  Package, 
  Bell, 
  LogOut, 
  User, 
  Award,
  Clock,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Phone,
  Workflow,
  Send,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Timer,
  UserPlus,
  X,
  ListTodo,
  Zap,
  Plus,
  Trash2,
  StickyNote,
  AlertCircle,
  ChevronRight,
  ArrowLeft,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import OnboardingForm from './OnboardingForm';

// --- Configuration & Constants ---

const DAILY_TASKS_TEMPLATE = [
  { name: 'Line Check', status: 'Pending' },
  { name: 'Random Conversation Check', status: 'Pending' },
  { name: 'Workflow Check', status: 'Pending' },
  { name: 'Test Message', status: 'Pending', weekly: true },
  { name: 'Handoff Check', status: 'Pending' },
];

// Enhanced Task Templates with Subtasks
const FULFILLMENT_TASK_TEMPLATES = {
  'AI Agent': [
    { name: 'Prompt Engineering', subtasks: ['Analyze client tone', 'Write system prompt', 'Test edge cases'] },
    { name: 'Knowledge Base Setup', subtasks: ['Upload PDF docs', 'Connect website URL', 'Verify data indexing'] },
    { name: 'Integration Testing', subtasks: ['Test on widget', 'Check API logs'] },
    { name: 'Deployment', subtasks: ['Publish to live', 'Final smoke test'] }
  ],
  'Workflows': [
    { name: 'Trigger Configuration', subtasks: ['Setup webhook', 'Verify trigger payload'] },
    { name: 'Data Mapping', subtasks: ['Map JSON keys', 'Handle null values'] },
    { name: 'Error Handling', subtasks: ['Setup retry logic', 'Add error notifications'] },
    { name: 'Live Release', subtasks: ['Activate workflow', 'Check first execution'] }
  ],
  'Line Connection': [
    { name: 'Porting Verification', subtasks: ['Check SID/Token', 'Verify porting date'] },
    { name: 'Outbound Testing', subtasks: ['Place test call', 'Verify caller ID'] }
  ],
  'n8n Connection': [],
  'External Connections': []
};

// --- Components ---

const Sidebar = ({ user }) => (
  <div className="sidebar">
    <div className="brand">
      <div className="logo-box"><ClipboardCheck className="logo-icon" /></div>
      <span>Vantage PM</span>
    </div>
    <nav className="nav-links">
      <NavLink to="/fulfillment" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <Package size={20} />
        <span>Fulfillment</span>
      </NavLink>
      <NavLink to="/checkup" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <Clock size={20} />
        <span>Daily Check up</span>
      </NavLink>
    </nav>
    <div className="sidebar-footer">
      <div className="user-profile">
        <div className="user-avatar"><User size={18} /></div>
        <div className="user-info">
          <p className="user-name">{user?.name || 'User'}</p>
          <p className="user-role">{user?.role || 'PM'}</p>
        </div>
      </div>
      <button className="logout-btn"><LogOut size={18} /></button>
    </div>
  </div>
);

const DashboardHeader = ({ title, points, notifications }) => (
  <header className="dashboard-header">
    <div className="header-left">
      <h1>{title}</h1>
      <p className="header-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
    </div>
    <div className="header-actions">
      <div className="notification-bell">
        <Bell size={20} />
        {notifications > 0 && <span className="badge">{notifications}</span>}
      </div>
      <div className="points-display">
        <Award size={18} />
        <span>{points} pts</span>
      </div>
    </div>
  </header>
);

const TaskCard = ({ task, onUpdate }) => {
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [issueDetail, setIssueDetail] = useState('');

  if (!task) return null;

  const handleStatusChange = (status) => {
    if (status === 'Issue') setShowIssueForm(true);
    else { onUpdate({ ...task, status, issueDetail: '' }); setShowIssueForm(false); }
  };

  const submitIssue = () => {
    onUpdate({ ...task, status: 'Issue', issueDetail, pushedToDev: true });
    setShowIssueForm(false);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'Line Check': return <Phone size={16} />;
      case 'Random Conversation Check': return <MessageSquare size={16} />;
      case 'Workflow Check': return <Workflow size={16} />;
      case 'Test Message': return <Send size={16} />;
      case 'Handoff Check': return <UserCheck size={16} />;
      default: return <ClipboardCheck size={16} />;
    }
  };

  return (
    <div className={`task-card-container ${task.status?.toLowerCase().replace(' ', '-') || 'pending'}`}>
      <div className="task-card">
        <div className="task-info">
          <div className="task-header">
            {getIcon(task.name)}
            <span className="task-name">{task.name}</span>
            {task.weekly && <span className="weekly-tag">Weekly</span>}
          </div>
          {task.pushedToDev && <div className="dev-status"><AlertTriangle size={12} /> Pushed to Dev</div>}
        </div>
        <div className="task-actions">
          {task.status === 'Completed' ? <CheckCircle2 className="success-icon" /> : (
            <>
              <button onClick={() => handleStatusChange('Completed')} className="task-btn ok">OK</button>
              <button onClick={() => handleStatusChange('Issue')} className="task-btn fail">FAIL</button>
            </>
          )}
        </div>
      </div>
      
      {task.issueDetail && !showIssueForm && (
        <div className="issue-report">
          <strong>Reported:</strong> {task.issueDetail}
        </div>
      )}

      <AnimatePresence>
        {showIssueForm && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }} 
            className="issue-form-wrapper"
          >
            <div className="issue-form">
              <textarea 
                placeholder="Detail for dev team..." 
                value={issueDetail} 
                onChange={(e) => setIssueDetail(e.target.value)} 
              />
              <div className="form-actions">
                <button onClick={() => setShowIssueForm(false)} className="btn-secondary">Cancel</button>
                <button onClick={submitIssue} className="btn-primary sm">Report</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ClientGroup = ({ client, onUpdateTask }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const tasks = client?.tasks || [];
  const completedCount = tasks.filter(t => t.status === 'Completed').length;
  const issueCount = tasks.filter(t => t.status === 'Issue').length;

  if (!client) return null;

  return (
    <div className="client-group glass-morphism">
      <div className="client-group-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="client-identity">
          <h3>{client.name}</h3>
          <span className="client-company">{client.company}</span>
        </div>
        <div className="client-progress">
          <div className="progress-pills">
            <span className="pill ok">{completedCount}/5 OK</span>
            {issueCount > 0 && <span className="pill fail">{issueCount} Issue</span>}
          </div>
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </div>
      <AnimatePresence>
        {isExpanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="client-tasks-grid">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} onUpdate={(updatedTask) => onUpdateTask(client.id, updatedTask)} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Fulfillment Page ---

const Fulfillment = ({ clients, setClients, points, setPoints, notifications }) => {
  const [showOnboard, setShowOnboard] = useState(false);
  const [selectedClientForTasks, setSelectedClientForTasks] = useState(null);

  const activeFulfillment = clients.filter(c => c.status === 'fulfillment');

  const handleOnboard = (newClient) => {
    setClients(prev => [...prev, newClient]);
    setShowOnboard(false);
  };

  const completeFulfillment = (id) => {
    setClients(prev => prev.map(c => 
      c.id === id ? { ...c, status: 'daily', exitedAt: new Date().toISOString() } : c
    ));
    setPoints(prev => prev + 50);
    if (selectedClientForTasks?.id === id) setSelectedClientForTasks(null);
  };

  const updateFulfillmentTask = (clientId, taskId, updates) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          fulfillmentTasks: (c.fulfillmentTasks || []).map(t => t.id === taskId ? { ...t, ...updates } : t)
        };
      }
      return c;
    }));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="page-content">
      <DashboardHeader title="Fulfillment Center" points={points} notifications={notifications} />
      
      <div className="fulfillment-layout">
        <div className="fulfillment-main">
          <div className="onboarding-trigger">
            <button onClick={() => setShowOnboard(true)} className="btn-primary">
              <UserPlus size={20} /> Onboard New Client
            </button>
          </div>

          <div className="fulfillment-list-header">
            <div className="col-client">Client / Company</div>
            <div className="col-timer">Duration</div>
            <div className="col-progress">Task Progress</div>
            <div className="col-action">Action</div>
          </div>

          <div className="fulfillment-list">
            {activeFulfillment.map(client => (
              <FulfillmentRow 
                key={client.id} 
                client={client} 
                onOpenTasks={() => setSelectedClientForTasks(client)} 
              />
            ))}
            {activeFulfillment.length === 0 && (
              <div className="empty-state glass-morphism">
                <Timer size={48} className="dim-icon" />
                <h3>No active fulfillment</h3>
                <p>Add a client to start the tracking timer.</p>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {selectedClientForTasks && clients.find(c => c.id === selectedClientForTasks.id) && (
            <TaskSidebar 
              client={clients.find(c => c.id === selectedClientForTasks.id)} 
              onClose={() => setSelectedClientForTasks(null)}
              onUpdateTask={updateFulfillmentTask}
              onComplete={completeFulfillment}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showOnboard && <OnboardingForm onCancel={() => setShowOnboard(false)} onConfirm={handleOnboard} />}
      </AnimatePresence>
    </motion.div>
  );
};


const FulfillmentRow = ({ client, onOpenTasks }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(client.enteredAt).getTime();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [client.enteredAt]);

  const formatTime = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return `${h > 0 ? h + 'h ' : ''}${m}m ${s % 60}s`;
  };

  const tasks = client.fulfillmentTasks || [];
  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  return (
    <motion.div layout className="fulfillment-row glass-morphism clickable" onClick={onOpenTasks}>
      <div className="col-client">
        <div className="client-info">
          <span className="client-name">{client.name}</span>
          <span className="client-company">{client.company}</span>
        </div>
      </div>
      <div className="col-timer">
        <div className="timer-pill">
          <Timer size={14} />
          <span>{formatTime(elapsed)}</span>
        </div>
      </div>
      <div className="col-progress">
        <div className="progress-bar-container">
          <div className="progress-text">{completedCount}/{totalCount} Tasks</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(completedCount / totalCount) * 100}%` }}></div>
          </div>
        </div>
      </div>
      <div className="col-action">
        <button className="row-action-btn">
          Manage Tasks <ChevronRight size={16} />
        </button>
      </div>
    </motion.div>
  );
};

const TaskSidebar = ({ client, onClose, onUpdateTask, onComplete }) => {
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const fulfillmentTasks = client.fulfillmentTasks || [];
  const allTasksDone = fulfillmentTasks.length > 0 && fulfillmentTasks.every(t => t.completed);
  const noTasks = fulfillmentTasks.length === 0;

  const handleToggleTaskStatus = (task) => {
    if (!task.completed) {
      const allSubtasksDone = (task.subtasks || []).every(s => s.completed);
      if (!allSubtasksDone) {
        setErrorMsg(`Complete all subtasks for "${task.name}" first.`);
        setTimeout(() => setErrorMsg(null), 3000);
        return;
      }
    }
    onUpdateTask(client.id, task.id, { completed: !task.completed });
  };

  const selectedTask = fulfillmentTasks.find(t => t.id === selectedTaskId);

  return (
    <motion.div initial={{ x: 500 }} animate={{ x: 0 }} exit={{ x: 500 }} className="task-sidebar glass-morphism">
      <AnimatePresence mode="wait">
        {!selectedTask ? (
          <motion.div key="list" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} className="sidebar-view">
            <div className="sidebar-header">
              <div className="header-text">
                <h3>Fulfillment Tasks</h3>
                <p>{client.name} / {client.company}</p>
              </div>
              <button onClick={onClose} className="close-btn"><X size={20} /></button>
            </div>

            <div className="sidebar-content">
              <AnimatePresence>
                {errorMsg && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="error-alert">
                    <Lock size={14} /> {errorMsg}
                  </motion.div>
                )}
              </AnimatePresence>

              {noTasks ? (
                <div className="empty-tasks">
                  <Zap size={32} className="dim-icon" />
                  <p>No configuration tasks required.</p>
                </div>
              ) : (
                <div className="tasks-list">
                  {fulfillmentTasks.map(task => {
                    const subtasks = task.subtasks || [];
                    const subtasksDone = subtasks.every(s => s.completed);
                    const isGated = subtasks.length > 0 && !subtasksDone;

                    return (
                      <div key={task.id} className={`sidebar-task-item ${task.completed ? 'done' : ''} ${isGated ? 'gated' : ''}`}>
                        <div className="checkbox-container">
                          <div className="checkbox" onClick={() => handleToggleTaskStatus(task)}>
                            {task.completed ? <CheckCircle2 size={16} /> : (isGated ? <Lock size={14} className="lock-icon" /> : null)}
                          </div>
                        </div>
                        <div className="task-clickable-area" onClick={() => setSelectedTaskId(task.id)}>
                          <div className="task-text">
                            <span className="task-category">{task.category}</span>
                            <span className="task-name">{task.name}</span>
                          </div>
                          <div className="task-badges">
                            {subtasks.length > 0 && <span className={`mini-badge ${subtasksDone ? 'success' : ''}`}><ListTodo size={10} /> {subtasks.filter(s => s.completed).length}/{subtasks.length}</span>}
                            {task.notes && <span className="mini-badge"><StickyNote size={10} /></span>}
                            {task.delayReason && <span className="mini-badge delay"><AlertCircle size={10} /></span>}
                            <ChevronRight size={14} className="dim-icon" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="sidebar-footer-action">
              <button 
                className={`btn-primary full-width luxury-complete ${(!allTasksDone && !noTasks) ? 'disabled' : ''}`}
                disabled={!allTasksDone && !noTasks}
                onClick={() => onComplete(client.id)}
              >
                <CheckCircle2 size={18} /> 
                {allTasksDone || noTasks ? 'Fulfillment Complete' : 'Complete All Tasks First'}
              </button>
            </div>
          </motion.div>
        ) : (
          <TaskDetailView 
            task={selectedTask} 
            onBack={() => setSelectedTaskId(null)}
            onUpdate={(updates) => onUpdateTask(client.id, selectedTask.id, updates)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const TaskDetailView = ({ task, onBack, onUpdate }) => {
  const [newSubtask, setNewSubtask] = useState('');

  const addSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    const subtasks = [...(task.subtasks || []), { id: Date.now(), text: newSubtask, completed: false }];
    onUpdate({ subtasks, completed: false }); // Reset completion if new subtask added
    setNewSubtask('');
  };

  const toggleSubtask = (id) => {
    const subtasks = task.subtasks.map(s => s.id === id ? { ...s, completed: !s.completed } : s);
    const allDone = subtasks.every(s => s.completed);
    onUpdate({ subtasks, completed: allDone ? task.completed : false });
  };

  const deleteSubtask = (id) => {
    const subtasks = task.subtasks.filter(s => s.id !== id);
    onUpdate({ subtasks });
  };

  return (
    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="sidebar-view detail-view">
      <div className="sidebar-header">
        <button onClick={onBack} className="back-btn"><ArrowLeft size={20} /> Back</button>
        <div className="header-text centered">
          <span className="task-category">{task.category}</span>
          <h3>{task.name}</h3>
        </div>
      </div>

      <div className="sidebar-content">
        <section className="detail-section">
          <label><StickyNote size={16} /> Notes</label>
          <textarea 
            placeholder="Add implementation notes, credentials, or setup details..."
            value={task.notes || ''}
            onChange={(e) => onUpdate({ notes: e.target.value })}
          />
        </section>

        <section className="detail-section">
          <label><AlertCircle size={16} /> Delay Reason (If applicable)</label>
          <select 
            value={task.delayReason || ''}
            onChange={(e) => onUpdate({ delayReason: e.target.value })}
          >
            <option value="">No Delay</option>
            <option value="Client Credentials Missing">Client Credentials Missing</option>
            <option value="Technical Bug">Technical Bug</option>
            <option value="Awaiting API Approval">Awaiting API Approval</option>
            <option value="Strategy Change">Strategy Change</option>
            <option value="Other">Other</option>
          </select>
        </section>

        <section className="detail-section subtasks-section">
          <label><ListTodo size={16} /> Subtasks</label>
          <div className="subtasks-list">
            {(task.subtasks || []).map(sub => (
              <div key={sub.id} className="subtask-item">
                <div className={`mini-checkbox ${sub.completed ? 'checked' : ''}`} onClick={() => toggleSubtask(sub.id)}>
                  {sub.completed && <CheckCircle2 size={12} />}
                </div>
                <span className={sub.completed ? 'done' : ''}>{sub.text}</span>
                <button onClick={() => deleteSubtask(sub.id)} className="delete-subtask"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <form onSubmit={addSubtask} className="add-subtask-form">
            <input 
              placeholder="Add a subtask..." 
              value={newSubtask}
              onChange={e => setNewSubtask(e.target.value)}
            />
            <button type="submit"><Plus size={18} /></button>
          </form>
        </section>
      </div>
    </motion.div>
  );
};

// --- Daily Checkup Page ---

const DailyCheckup = ({ clients, setClients, points, setPoints, notifications, setNotifications }) => {
  const activeDaily = clients.filter(c => c.status === 'daily');

  const handleUpdateTask = (clientId, updatedTask) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) return { ...c, tasks: (c.tasks || []).map(t => t.id === updatedTask.id ? updatedTask : t) };
      return c;
    }));
    if (updatedTask.status === 'Completed') setPoints(prev => prev + 5);
    else if (updatedTask.status === 'Issue') { setNotifications(prev => prev + 1); setPoints(prev => prev - 10); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="page-content">
      <DashboardHeader title="Daily Checkup" points={points} notifications={notifications} />
      <div className="clients-stack">
        {activeDaily.map(client => (
          <ClientGroup key={client.id} client={client} onUpdateTask={handleUpdateTask} />
        ))}
        {activeDaily.length === 0 && (
          <div className="empty-state glass-morphism">
            <Package size={40} className="dim-icon" />
            <p>No active clients. Complete fulfillment to move them here.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// --- Login & Root ---

const LoginPage = ({ onLogin }) => (
  <div className="login-screen">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="login-card glass-morphism">
      <div className="brand login-brand">
        <div className="logo-box large"><ClipboardCheck size={32} /></div>
        <span>Vantage PM</span>
      </div>
      <h2>Welcome Back, Yash</h2>
      <form className="login-form" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
        <div className="input-group"><label>Email Address</label><input type="email" defaultValue="yash@vantage.com" required /></div>
        <div className="input-group"><label>Password</label><input type="password" defaultValue="password123" required /></div>
        <button type="submit" className="btn-primary full-width">Sign In</button>
      </form>
    </motion.div>
  </div>
);

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [points, setPoints] = useState(1240);
  const [notifications, setNotifications] = useState(0);
  const [clients, setClients] = useState([]);
  
  if (!isAuthenticated) return <LoginPage onLogin={() => setIsAuthenticated(true)} />;

  return (
    <Router>
      <div className="app-container">
        <Sidebar user={{ name: 'Yash', role: 'Lead PM' }} />
        <main className="main-content">
          <Routes>
            <Route path="/fulfillment" element={<Fulfillment clients={clients} setClients={setClients} points={points} setPoints={setPoints} notifications={notifications} />} />
            <Route path="/checkup" element={<DailyCheckup clients={clients} setClients={setClients} points={points} setPoints={setPoints} notifications={notifications} setNotifications={setNotifications} />} />
            <Route path="/" element={<Navigate to="/fulfillment" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
