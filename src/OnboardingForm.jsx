import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, X, Check } from 'lucide-react';
import './OnboardingForm.css';

const SERVICES = [
  'AI Agent',
  'Workflows',
  'CRM Setup (GHL)',
  'Meta Ads Management',
  'iMessage / Messaging Setup'
];

const WORKFLOWS_LIST = [
  { id: 'wf1', name: 'New Lead Instant Outreach', desc: 'Fires the moment a new lead comes in. iMessage-first, SMS fallback. Goal: reply within 5 minutes.' },
  { id: 'wf2', name: 'Lead Re-engagement (Cold Lead Resurrect)', desc: 'For leads that went quiet after the first touch. 3–5 message sequence over 14–21 days.' },
  { id: 'wf3', name: 'Appointment Confirmation', desc: 'Post-booking confirmation with date/time, plus reminders 24hrs and 1hr before.' },
  { id: 'wf4', name: 'No-Show Follow-Up', desc: 'Triggers if a call/appointment is not marked attended. 3-message sequence to rebook.' },
  { id: 'wf5', name: 'Cancellation Flow', desc: 'Triggers when someone cancels. Acknowledge, handle objection, offer to rebook.' },
  { id: 'wf6', name: 'Showed — Not Closed (Follow-Up)', desc: 'For leads who got on the call but didn\'t buy. Short-term follow-up over 5–7 days.' },
  { id: 'wf7', name: 'Closed Won — Onboarding Handoff', desc: 'Confirmation, next steps, and what to expect. Makes the handover feel premium.' },
  { id: 'wf8', name: 'Closed Lost — Long-Term Nurture', desc: 'They said no or "not now." 30/60/90 day drip to stay top of mind.' },
  { id: 'wf9', name: 'Short-Term Nurture (0–7 Days)', desc: 'For warm leads not yet ready to book. Daily-ish touches, value-led.' },
  { id: 'wf10', name: 'Long-Term Nurture (30–90 Days)', desc: 'For leads that need more time. Monthly check-ins, testimonials, case studies.' },
  { id: 'wf11', name: 'Stale Opportunity Alert', desc: 'For deals sitting in a pipeline stage too long. Internal alert + automated nudge to the lead.' },
  { id: 'wf12', name: 'Objection-Specific Follow-Up', desc: 'Triggered by tag (e.g. "price objection", "timing objection"). Sends tailored messaging.' },
  { id: 'wf13', name: 'Review / Referral Request', desc: 'Sent 1–2 weeks after onboarding. Requests a testimonial and a referral.' },
  { id: 'wf14', name: 'Upsell / Cross-Sell Sequence', desc: 'For existing clients. Introduces additional services at the right moment.' },
  { id: 'wf15', name: 'Unresponsive Lead Final Breakup', desc: 'A "closing the loop" message after all nurture has been exhausted.' }
];

const DAILY_TASKS_TEMPLATE = [
  { name: 'Line Check', status: 'Pending' },
  { name: 'Random Conversation Check', status: 'Pending' },
  { name: 'Workflow Check', status: 'Pending' },
  { name: 'Test Message', status: 'Pending', weekly: true },
  { name: 'Handoff Check', status: 'Pending' },
];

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
  'CRM Setup (GHL)': [],
  'Meta Ads Management': [],
  'iMessage / Messaging Setup': []
};

export default function OnboardingForm({ onCancel, onConfirm }) {
  const [selectedServices, setSelectedServices] = useState([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({ workflows: [] });

  const toggleService = (service) => {
    setSelectedServices(prev => 
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const handleInput = (key, val) => {
    setFormData(prev => ({ ...prev, [key]: val }));
  };

  const toggleWorkflow = (wfId) => {
    setFormData(prev => {
      const wfs = prev.workflows || [];
      return {
        ...prev,
        workflows: wfs.includes(wfId) ? wfs.filter(w => w !== wfId) : [...wfs, wfId]
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    
    setTimeout(() => {
      let fulfillmentTasks = [];
      selectedServices.forEach(sel => {
        const template = FULFILLMENT_TASK_TEMPLATES[sel] || [];
        if (template.length > 0) {
          template.forEach(taskTpl => {
            fulfillmentTasks.push({ 
              id: Math.random().toString(36).substr(2, 9), 
              name: taskTpl.name, 
              category: sel, 
              completed: false,
              notes: '',
              delayReason: '',
              subtasks: taskTpl.subtasks.map(st => ({ id: Math.random().toString(36).substr(2, 9), text: st, completed: false }))
            });
          });
        } else {
           fulfillmentTasks.push({ 
              id: Math.random().toString(36).substr(2, 9), 
              name: `${sel} General Setup`, 
              category: sel, 
              completed: false,
              notes: '',
              delayReason: '',
              subtasks: []
            });
        }
      });

      onConfirm({
        id: Date.now(),
        name: formData.fullName || 'New Client',
        company: formData.companyName || 'Unknown Company',
        status: 'fulfillment',
        enteredAt: new Date().toISOString(),
        fulfillmentTasks,
        tasks: DAILY_TASKS_TEMPLATE.map((t, idx) => ({ ...t, id: `${Date.now()}-${idx}` }))
      });
    }, 3000);
  };

  if (isSubmitted) {
    return (
      <div className="ws-overlay">
        <div className="ws-container" style={{ padding: '80px 40px' }}>
          <div className="ws-success-state">
            <CheckCircle2 size={72} className="ws-success-icon" />
            <h2>Thanks! We've received your details.</h2>
            <p>A member of the Whatsnap AI team will be in touch within 24 hours to confirm your onboarding call.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ws-overlay">
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="ws-container">
        <button className="ws-close" onClick={onCancel}><X size={28} /></button>
        
        <div className="ws-header">
          <h1>Whatsnap AI — Client Onboarding</h1>
          <p>Configure your setup requirements. Please fill out all relevant sections.</p>
        </div>

        <form className="ws-body" onSubmit={handleSubmit}>
          
          {/* STEP 1: SERVICE SELECTION */}
          <div className="ws-section">
            <h2 className="ws-section-title">Step 1 — Service Selection</h2>
            <p className="ws-helper-text">Select all the services included in your plan. Only those sections will appear below.</p>
            
            <div className="ws-services-grid">
              {SERVICES.map(service => (
                <div 
                  key={service} 
                  className={`ws-service-card ${selectedServices.includes(service) ? 'selected' : ''}`}
                  onClick={() => toggleService(service)}
                >
                  <div className="ws-indicator">
                    {selectedServices.includes(service) ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </div>
                  <span>{service}</span>
                </div>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {/* SECTION A: AI AGENT */}
            {selectedServices.includes('AI Agent') && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="ws-section">
                <h2 className="ws-section-title">Section A — AI Agent</h2>
                
                <div className="ws-batch">
                  <h3 className="ws-batch-title">Batch 1 — Agent Basics</h3>
                  <div className="ws-form-group">
                    <label>1. What is the company name? <span className="ws-req">*</span></label>
                    <input required className="ws-input" type="text" onChange={(e) => handleInput('companyName', e.target.value)} />
                  </div>
                  <div className="ws-form-group">
                    <label>2. What does the company do?</label>
                    <p className="ws-helper-text">1–3 sentences — what they sell, who they serve, what problem they solve</p>
                    <textarea className="ws-textarea" onChange={(e) => handleInput('ai_q2', e.target.value)} />
                  </div>
                  <div className="ws-form-group">
                    <label>3. What is the agent's name?</label>
                    <p className="ws-helper-text">If you don't have one, Whatsnap AI will suggest one based on the brand</p>
                    <input className="ws-input" type="text" onChange={(e) => handleInput('ai_q3', e.target.value)} />
                  </div>
                  <div className="ws-form-group">
                    <label>4. What is the agent's role / title?</label>
                    <p className="ws-helper-text">e.g. "Sales Assistant", "Party Coordinator", "Acquisition Agent"</p>
                    <input className="ws-input" type="text" onChange={(e) => handleInput('ai_q4', e.target.value)} />
                  </div>
                  <div className="ws-form-group">
                    <label>5. What is the ONE primary goal of this agent? <span className="ws-req">*</span></label>
                    <p className="ws-helper-text">e.g. book a demo, collect a deposit, qualify a lead and schedule a call, answer support questions</p>
                    <input required className="ws-input" type="text" onChange={(e) => handleInput('primaryGoal', e.target.value)} />
                  </div>
                </div>

                <div className="ws-batch">
                  <h3 className="ws-batch-title">Batch 2 — Personality & Voice</h3>
                  <div className="ws-form-group">
                    <label>6. How should the agent sound?</label>
                    <p className="ws-helper-text">e.g. casual and texty like a CEO firing off messages, professional and warm, fun and energetic</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>7. Who should the agent feel like to the person talking to them?</label>
                    <p className="ws-helper-text">e.g. "a trusted advisor", "a fun party coordinator"</p>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>8. Who should the agent NOT feel like?</label>
                    <p className="ws-helper-text">e.g. "not a bot reading scripts", "not a sleazy salesperson"</p>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>9. Any specific language or formatting rules?</label>
                    <p className="ws-helper-text">e.g. casual slang OK, no emojis, typos for authenticity</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>10. Does the agent need to speak multiple languages?</label>
                    <p className="ws-helper-text">If yes, which ones and any formatting rules per language?</p>
                    <input className="ws-input" type="text" />
                  </div>
                </div>

                <div className="ws-batch">
                  <h3 className="ws-batch-title">Batch 3 — Conversation Flow & Qualification</h3>
                  <div className="ws-form-group">
                    <label>11. What does the agent need to find out about the lead before moving them forward?</label>
                    <p className="ws-helper-text">List the qualifying questions — e.g. budget, location, party type</p>
                    <textarea className="ws-textarea" />
                    <div className="ws-callout">
                      <p><strong>Important:</strong> Your AI agent will ask a maximum of 3–4 qualifying questions during a conversation. Please make sure the questions above are prioritised — your top 3–4 are what the agent will use. Whatsnap AI will help you finalise these on your onboarding call.</p>
                    </div>
                  </div>
                  <div className="ws-form-group">
                    <label>12. What is the ideal conversation path?</label>
                    <p className="ws-helper-text">Walk through the stages — what happens first, second, third...</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>13. What makes someone a GOOD lead / qualified?</label>
                    <p className="ws-helper-text">What signals that this person is the right fit?</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>14. What makes someone UNQUALIFIED or a reason to end / redirect?</label>
                    <p className="ws-helper-text">e.g. wrong geography, hostile, competitor, not in the trade</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>15. Is there any pre-filled CRM or quiz data the agent can use to skip questions?</label>
                    <p className="ws-helper-text">If yes, what are the field variable names? e.g. {`{{contact.ad_spend}}`}, {`{{contact.city}}`}</p>
                    <input className="ws-input" type="text" />
                  </div>
                </div>

                <div className="ws-batch">
                  <h3 className="ws-batch-title">Batch 4 — Pricing, Objections & Hard Rules</h3>
                  <div className="ws-form-group">
                    <label>16. Does the agent discuss pricing?</label>
                    <p className="ws-helper-text">If yes: when, how, and what specific pricing exists? If no: what should it do when pushed?</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>17. What are the 3–5 most common objections and how should the agent respond?</label>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>18. What are the things this agent must NEVER do?</label>
                    <p className="ws-helper-text">e.g. never invent pricing, never reveal it's AI, never use dashes</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>19. What should trigger a human handoff — and who does it go to?</label>
                    <p className="ws-helper-text">e.g. pricing questions, hostile leads — and what tag gets added?</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>20. Any compliance or industry-specific rules?</label>
                    <p className="ws-helper-text">e.g. TCPA consent, HIPAA, 18+ age requirements, real estate licensing constraints</p>
                    <textarea className="ws-textarea" />
                  </div>
                </div>

                <div className="ws-batch">
                  <h3 className="ws-batch-title">Batch 5 — Tools, Integrations & Memory</h3>
                  <div className="ws-form-group">
                    <label>21. What tools does the agent have access to?</label>
                    <p className="ws-helper-text">e.g. calendar booking, CRM lookup, payment link generator — list names and what each does</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>22. Does the agent need to track conversation state across messages?</label>
                    <p className="ws-helper-text">If yes, what fields need to be remembered? e.g. stage progress, lead data</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>23. Is there a booking link, payment link, or external URL the agent should use?</label>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>24. What happens after the agent completes its goal?</label>
                    <p className="ws-helper-text">e.g. human teammate follows up, confirmation sent, conversation ends</p>
                    <textarea className="ws-textarea" />
                  </div>
                </div>

                <div className="ws-batch">
                  <h3 className="ws-batch-title">Batch 6 — Optional / Advanced</h3>
                  <div className="ws-form-group">
                    <label>25. Does the agent have a backstory?</label>
                    <p className="ws-helper-text">e.g. "You built this company because you saw X problem..." — makes the agent feel human and real</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>26. Any real client success stories or social proof the agent can reference?</label>
                    <p className="ws-helper-text">Names, outcomes, links to videos or testimonials</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>27. Any specific intro message for first contact?</label>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>28. How should hostile or uninterested leads be handled?</label>
                    <p className="ws-helper-text">What triggers a conversation end? What closing message? What tag?</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>29. Anything else important about how this agent should behave?</label>
                    <textarea className="ws-textarea" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* SECTION B: WORKFLOWS */}
            {selectedServices.includes('Workflows') && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="ws-section">
                <h2 className="ws-section-title">Section B — Workflows</h2>
                <p className="ws-helper-text">Select all the workflows you want set up for your business. These will be built and activated inside your GHL account.</p>
                
                <div className="ws-workflow-list">
                  {WORKFLOWS_LIST.map(wf => (
                    <div 
                      key={wf.id} 
                      className={`ws-workflow-item ${formData.workflows.includes(wf.id) ? 'selected' : ''}`}
                      onClick={() => toggleWorkflow(wf.id)}
                    >
                      <div className="ws-workflow-checkbox">
                        {formData.workflows.includes(wf.id) && <Check size={16} />}
                      </div>
                      <div className="ws-workflow-content">
                        <h4>{wf.name}</h4>
                        <p>{wf.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="ws-form-group" style={{ marginTop: '24px' }}>
                  <label>Is there anything specific about how you want these workflows to run? Any messaging tone, timing preferences, or context we should know?</label>
                  <textarea className="ws-textarea" />
                </div>
              </motion.div>
            )}

            {/* SECTION C: CRM SETUP */}
            {selectedServices.includes('CRM Setup (GHL)') && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="ws-section">
                <h2 className="ws-section-title">Section C — CRM Setup (GHL)</h2>
                <div className="ws-batch">
                  <div className="ws-form-group">
                    <label>1. How many pipeline stages do you currently use (or want)?</label>
                    <p className="ws-helper-text">e.g. New Lead → Contacted → Qualified → Proposal Sent → Closed Won / Lost</p>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>2. List your pipeline stages in order:</label>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>3. How many team members will be using the CRM?</label>
                    <input className="ws-input" type="number" />
                  </div>
                  <div className="ws-form-group">
                    <label>4. Do you have an existing GHL account, or are we setting one up from scratch?</label>
                    <div className="ws-radio-group">
                      <label className="ws-radio-label">
                        <input type="radio" name="ghl_account" className="ws-radio-input" /> Existing account
                      </label>
                      <label className="ws-radio-label">
                        <input type="radio" name="ghl_account" className="ws-radio-input" /> Setting up new
                      </label>
                    </div>
                  </div>
                  <div className="ws-form-group">
                    <label>5. What is the average deal value in your business?</label>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>6. What does a "qualified lead" look like in your pipeline?</label>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>7. Are there any automations currently running in your GHL that we need to be aware of or preserve?</label>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>8. Any other notes about your CRM setup?</label>
                    <textarea className="ws-textarea" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* SECTION D: META ADS */}
            {selectedServices.includes('Meta Ads Management') && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="ws-section">
                <h2 className="ws-section-title">Section D — Meta Ads Management</h2>
                <div className="ws-batch">
                  <div className="ws-form-group">
                    <label>1. What is your monthly ad budget?</label>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>2. What is the primary offer you are running ads for?</label>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>3. Who is your target audience?</label>
                    <p className="ws-helper-text">Location, age range, interests, job roles, etc.</p>
                    <textarea className="ws-textarea" />
                  </div>
                  <div className="ws-form-group">
                    <label>4. Do you have existing creatives (images/videos), or do we need to create them?</label>
                    <div className="ws-radio-group">
                      <label className="ws-radio-label"><input type="radio" name="creatives" className="ws-radio-input" /> I have creatives</label>
                      <label className="ws-radio-label"><input type="radio" name="creatives" className="ws-radio-input" /> Please create them</label>
                      <label className="ws-radio-label"><input type="radio" name="creatives" className="ws-radio-input" /> Mix of both</label>
                    </div>
                  </div>
                  <div className="ws-form-group">
                    <label>5. What is the goal of the ads?</label>
                    <p className="ws-helper-text">e.g. lead gen form, DM conversation, landing page</p>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>6. Do you have a landing page or are we building one?</label>
                    <div className="ws-radio-group">
                      <label className="ws-radio-label"><input type="radio" name="lp" className="ws-radio-input" /> Have one</label>
                      <label className="ws-radio-label"><input type="radio" name="lp" className="ws-radio-input" /> Need one built</label>
                      <label className="ws-radio-label"><input type="radio" name="lp" className="ws-radio-input" /> Not sure</label>
                    </div>
                  </div>
                  <div className="ws-form-group">
                    <label>7. What is your current cost per lead (if running ads already)?</label>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>8. What Facebook/Instagram Business Manager access will you provide?</label>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>9. Any other notes about your ads or target market?</label>
                    <textarea className="ws-textarea" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* SECTION E: IMESSAGE */}
            {selectedServices.includes('iMessage / Messaging Setup') && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="ws-section">
                <h2 className="ws-section-title">Section E — iMessage / Messaging Setup</h2>
                <div className="ws-batch">
                  <div className="ws-form-group">
                    <label>1. Are you currently using Twilio or another SMS provider in GHL?</label>
                    <div className="ws-radio-group">
                      <label className="ws-radio-label"><input type="radio" name="twilio" className="ws-radio-input" /> Yes — Twilio</label>
                      <label className="ws-radio-label"><input type="radio" name="twilio" className="ws-radio-input" /> Yes — Other</label>
                      <label className="ws-radio-label"><input type="radio" name="twilio" className="ws-radio-input" /> No — not set up yet</label>
                    </div>
                  </div>
                  <div className="ws-form-group">
                    <label>2. What is your primary outreach channel preference?</label>
                    <div className="ws-radio-group">
                      <label className="ws-radio-label"><input type="radio" name="channel" className="ws-radio-input" /> iMessage</label>
                      <label className="ws-radio-label"><input type="radio" name="channel" className="ws-radio-input" /> SMS</label>
                      <label className="ws-radio-label"><input type="radio" name="channel" className="ws-radio-input" /> WhatsApp</label>
                      <label className="ws-radio-label"><input type="radio" name="channel" className="ws-radio-input" /> Let Whatsnap decide based on contact</label>
                    </div>
                  </div>
                  <div className="ws-form-group">
                    <label>3. How many contacts/leads do you message per month (approximately)?</label>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>4. Do you have an existing Apple device to connect, or do you need one provisioned?</label>
                    <div className="ws-radio-group">
                      <label className="ws-radio-label"><input type="radio" name="apple" className="ws-radio-input" /> I have a device</label>
                      <label className="ws-radio-label"><input type="radio" name="apple" className="ws-radio-input" /> I need one provisioned</label>
                    </div>
                  </div>
                  <div className="ws-form-group">
                    <label>5. What GHL subaccount will this be connected to?</label>
                    <p className="ws-helper-text">Subaccount name or URL</p>
                    <input className="ws-input" type="text" />
                  </div>
                  <div className="ws-form-group">
                    <label>6. Any other notes about your messaging setup?</label>
                    <textarea className="ws-textarea" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FINAL SUBMIT SECTION */}
          <div className="ws-footer">
            <h2 className="ws-section-title" style={{border: 'none', padding: 0}}>Final Details</h2>
            <div className="ws-batch" style={{marginTop: '16px'}}>
              <div className="ws-form-group">
                <label>Full Name <span className="ws-req">*</span></label>
                <input required className="ws-input" type="text" onChange={(e) => handleInput('fullName', e.target.value)} />
              </div>
              <div className="ws-form-group">
                <label>Business Email <span className="ws-req">*</span></label>
                <input required className="ws-input" type="email" onChange={(e) => handleInput('email', e.target.value)} />
              </div>
              <div className="ws-form-group">
                <label>Phone Number <span className="ws-req">*</span></label>
                <input required className="ws-input" type="tel" onChange={(e) => handleInput('phone', e.target.value)} />
              </div>
              <div className="ws-form-group">
                <label>Anything else you want us to know before your onboarding call?</label>
                <textarea className="ws-textarea" />
              </div>
            </div>

            <button type="submit" className="ws-submit-btn">Submit & Book My Onboarding Call</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
