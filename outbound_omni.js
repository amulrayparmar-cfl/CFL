/* =========================================================================
   OUTBOUND OMNI MODULE — Native Omnichannel UI (Sales & Collections WhatsApp)
   Inbound Omni (#main-chat-console) remains 100% unaffected.
   Implements BR-01 through BR-18 with synthetic dummy data.
   ========================================================================= */

(function () {
  const KEYWORD_RULES = [
    { category: 'Settlement', tagClass: 'oo-tag-settlement', keywords: ['settlement', 'settle', 'ots', 'one time', 'lump sum', 'lumpsum'] },
    { category: 'Closure', tagClass: 'oo-tag-closure', keywords: ['closure', 'close', 'noc', 'foreclose', 'foreclosure', 'full pay', 'close loan'] },
    { category: 'Part Payment', tagClass: 'oo-tag-part-payment', keywords: ['part payment', 'part pay', 'partial', 'half payment', 'installment', 'split'] },
    { category: 'Waiver', tagClass: 'oo-tag-waiver', keywords: ['waiver', 'waive', 'penalty', 'interest off', 'discount', 'charges remove', 'late fee'] },
    { category: 'Extension', tagClass: 'oo-tag-extension', keywords: ['extension', 'extend', 'more time', 'next week', 'salary date', 'delay', 'postpone'] },
    { category: 'Queries', tagClass: 'oo-tag-queries', keywords: ['statement', 'soa', 'emi date', 'balance', 'how much', 'clarify', 'help', 'query', 'schedule'] },
    { category: 'Legal', tagClass: 'oo-tag-legal', keywords: ['legal', 'notice', 'court', 'lawyer', 'advocate', 'arbitration', 'police', 'harass', 'complaint'] }
  ];

  const PROHIBITED_TERMS = [
    'idiot', 'stupid', 'cheat', 'fraudster', 'thief', 'shut up',
    'police will arrest', 'come to your house', 'destroy your credit',
    'bastard', 'nonsense', 'useless', 'threaten', 'seize your home'
  ];

  const INITIAL_WA_NUMBERS = [
    { id: 'wa-col-1', department: 'Collections', number: '+91 79 4800 1122', label: 'Chinmay Collections Primary', provider: 'MSG91', status: 'Connected', syncedAt: '02/12/2026 09:00 AM', isNewSync: false },
    { id: 'wa-col-2', department: 'Collections', number: '+91 79 4800 1133', label: 'Collections Settlement & Legal Desk', provider: 'MSG91', status: 'Connected', syncedAt: '02/12/2026 09:00 AM', isNewSync: false },
    { id: 'wa-sal-1', department: 'Sales', number: '+91 79 4800 2211', label: 'Chinmay Loan Sales Desk', provider: 'MSG91', status: 'Connected', syncedAt: '02/12/2026 09:00 AM', isNewSync: false }
  ];

  const INITIAL_FOLLOWERS = [
    { id: 'f1', name: 'Natalie Parker', role: 'Collections Follower', dept: 'Collections', status: 'Online', maxCapacity: 25, since: '09:30 AM · Dec 2' },
    { id: 'f2', name: 'Matt Callahan', role: 'Collections Follower', dept: 'Collections', status: 'Busy', maxCapacity: 25, since: '02:15 PM · Dec 2' },
    { id: 'f3', name: 'Ryan Gallagher', role: 'Sales CSE', dept: 'Sales', status: 'Online', maxCapacity: 25, since: '09:45 AM · Dec 2' },
    { id: 'f4', name: 'Chris Bradley', role: 'Team Leader', dept: 'Collections', status: 'Online', maxCapacity: 15, since: '10:00 AM · Dec 2' },
    { id: 'f5', name: 'Angelina Mercer', role: 'Legal Officer', dept: 'Legal', status: 'Online', maxCapacity: 15, since: '10:30 AM · Dec 2' },
    { id: 'f6', name: 'Robert Mercer Jr.', role: 'Manager', dept: 'All', status: 'Offline', maxCapacity: 10, since: '05:00 PM · Dec 2' }
  ];

  const INITIAL_TEMPLATES = [
    { id: 'TPL-101', name: 'EMI Payment Reminder & Link', dept: 'Collections', category: 'Payment Reminder', waStatus: 'Approved', active: true, updatedBy: 'Chris Bradley (TL)', body: 'Dear {{CustomerName}}, your EMI of ₹{{OverdueAmount}} for Loan {{LoanID}} is due. Pay securely here: {{PaymentLink}} - Chinmay Finlease.' },
    { id: 'TPL-102', name: 'Part Payment Confirmation Prompt', dept: 'Collections', category: 'Payment Reminder', waStatus: 'Approved', active: true, updatedBy: 'Robert Mercer Jr. (Manager)', body: 'Hello {{CustomerName}}, thank you for requesting a part payment on Loan {{LoanID}}. Use this instant payment link: {{PaymentLink}}' },
    { id: 'TPL-103', name: 'One-Time Settlement (OTS) Approved Offer', dept: 'Collections', category: 'Settlement Offer', waStatus: 'Approved', active: true, updatedBy: 'Chris Bradley (TL)', body: 'Dear {{CustomerName}}, your OTS proposal for Loan {{LoanID}} has been reviewed. Complete the approved settlement payment via {{PaymentLink}} before due date.' },
    { id: 'TPL-104', name: '20th-Hour Automated Check-In', dept: 'Both', category: 'Payment Reminder', waStatus: 'Approved', active: true, updatedBy: 'System (BR-15)', body: 'Hi {{CustomerName}}, checking in on your open request regarding Loan {{LoanID}}. Please reply if you need help or use {{PaymentLink}} to finish payment.' },
    { id: 'TPL-105', name: 'Loan Closure & NOC Dispatch', dept: 'Collections', category: 'NOC / Closure', waStatus: 'Approved', active: true, updatedBy: 'Robert Mercer Jr. (Manager)', body: 'Congratulations {{CustomerName}}! Loan {{LoanID}} has zero balance. Your Digital NOC will be issued within 48 working hours.' },
    { id: 'TPL-106', name: 'Pre-Approved Sales Top-Up Offer', dept: 'Sales', category: 'Sales Follow-up', waStatus: 'Approved', active: true, updatedBy: 'Robert Mercer Jr. (Manager)', body: 'Hi {{CustomerName}}, you qualify for an instant top-up loan! Reply YES to connect with your Sales CSE {{AgentName}}.' },
    { id: 'TPL-107', name: 'Legacy Manual UPI Notice (Obsolete)', dept: 'Collections', category: 'Payment Reminder', waStatus: 'Approved', active: false, updatedBy: 'Chris Bradley (TL)', body: 'Old template retired from active sending.' },
    { id: 'TPL-108', name: 'Festive Zero-Fee Waiver Offer', dept: 'Collections', category: 'Settlement Offer', waStatus: 'Pending WhatsApp Approval', active: false, updatedBy: 'Chris Bradley (TL)', body: 'Dear {{CustomerName}}, festive penalty waiver approved for Loan {{LoanID}}.' }
  ];

  const INITIAL_CONVERSATIONS = [
    {
      id: 'CONV-501',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1122',
      customerId: 'CUST-88401',
      customerName: 'Shah Rukh Shaikh',
      mobile: '+91 98250 11001',
      registered: true,
      assignedTo: 'Natalie Parker',
      assignedRole: 'Collections Follower',
      lastMsgTime: '02/12/2026 05:42 PM',
      inactivityHours: 20,
      hour20Sent: false,
      tags: ['Part Payment', 'Waiver'],
      crm: { loanId: 'LN-902411', nbfc: 'Chinmay Finlease Ltd', product: 'Personal Loan', emiAmount: 8450, overdueAmount: 16900, dpd: 24, bucket: 'SMA-1', lastPaymentDate: '12/10/2026' },
      summary: { points: 'Customer requested split part payment due to salary delay and asked for late penalty waiver.', requests: 'Part payment link for ₹8,450; 50% penalty waiver approval.', pendingActions: 'Follower to share payment link; TL review needed for Waiver request.' },
      messages: [
        { id: 'm1', dir: 'out', sender: 'Natalie Parker', text: 'Hello Shah Rukh ji, your Loan LN-902411 has 2 EMIs overdue (₹16,900). Please confirm when you can clear it.', time: '02/12/2026 10:15 AM', status: 'read' },
        { id: 'm2', dir: 'in', sender: 'Shah Rukh Shaikh', text: 'Madam my salary got delayed. Can I do a part payment of ₹8,450 today and get penalty waiver for the late charges?', time: '02/12/2026 05:42 PM' }
      ],
      queries: [
        { id: 'QRY-2041', category: 'Part Payment', status: 'Pending Action', owner: 'Natalie Parker', createdAt: '02/12/2026 05:42 PM', escalated: false, reason: 'Part payment ₹8,450 requested today', closureReason: '' },
        { id: 'QRY-2042', category: 'Waiver', status: 'Escalated', owner: 'Chris Bradley (Team Leader)', createdAt: '02/12/2026 05:42 PM', escalated: true, reason: 'Penalty waiver requires TL approval (BR-11)', closureReason: '' }
      ]
    },
    {
      id: 'CONV-502',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1133',
      customerId: 'CUST-88409',
      customerName: 'Salman Pathan',
      mobile: '+91 98250 11004',
      registered: true,
      assignedTo: 'Natalie Parker',
      assignedRole: 'Collections Follower',
      lastMsgTime: '02/12/2026 04:18 PM',
      inactivityHours: 20,
      hour20Sent: false,
      tags: ['Settlement', 'Legal'],
      crm: { loanId: 'LN-875320', nbfc: 'Chinmay Finlease Ltd', product: 'Instant Business Loan', emiAmount: 14200, overdueAmount: 56800, dpd: 94, bucket: 'NPA / Legal', lastPaymentDate: '19/08/2026' },
      summary: { points: 'Customer received arbitration notice and requested one-time settlement.', requests: 'Clarification on legal notice & OTS lump sum discount.', pendingActions: 'Legal Officer & Manager approval required for OTS figure.' },
      messages: [
        { id: 'm3', dir: 'out', sender: 'Natalie Parker', text: 'Dear Salman, Loan LN-875320 is 94 DPD. Formal demand notice was dispatched. Let us resolve this amicably.', time: '02/12/2026 02:10 PM', status: 'read' },
        { id: 'm4', dir: 'in', sender: 'Salman Pathan', text: 'I received a legal notice yesterday. I want to close via one time settlement if you reduce interest.', time: '02/12/2026 04:18 PM' }
      ],
      queries: [
        { id: 'QRY-2038', category: 'Legal', status: 'Escalated', owner: 'Angelina Mercer (Legal Officer)', createdAt: '02/12/2026 04:18 PM', escalated: true, reason: 'Legal notice query routed to Legal Officer', closureReason: '' },
        { id: 'QRY-2039', category: 'Settlement', status: 'Escalated', owner: 'Robert Mercer Jr. (Manager)', createdAt: '02/12/2026 04:18 PM', escalated: true, reason: 'OTS approval workflow triggered', closureReason: '' }
      ]
    },
    {
      id: 'CONV-503',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1122',
      customerId: 'CUST-88415',
      customerName: 'Deepika Kulkarni',
      mobile: '+91 98250 11002',
      registered: true,
      assignedTo: 'Matt Callahan',
      assignedRole: 'Collections Follower',
      lastMsgTime: '02/12/2026 01:05 PM',
      inactivityHours: 2,
      hour20Sent: true,
      tags: ['Closure', 'Queries'],
      crm: { loanId: 'LN-910055', nbfc: 'Chinmay Finlease Ltd', product: 'Personal Loan', emiAmount: 6200, overdueAmount: 0, dpd: 0, bucket: 'Regular / Paid', lastPaymentDate: '02/12/2026' },
      summary: { points: 'Customer paid pending foreclosure amount via Razorpay link; 1hr inactivity auto-closed query.', requests: 'Digital NOC certificate for closed loan.', pendingActions: 'Auto-closed cleanly; chat history preserved if customer replies.' },
      messages: [
        { id: 'm5', dir: 'in', sender: 'Deepika Kulkarni', text: 'Please share payment link for full closure and NOC.', time: '02/12/2026 11:20 AM' },
        { id: 'm6', dir: 'out', sender: 'Matt Callahan', text: 'Sure Deepika ji! Here is your secure closure link.', time: '02/12/2026 11:25 AM', status: 'read', paymentLink: { id: 'PAY-7701', amount: 18600, gateway: 'Razorpay', purpose: 'Full Loan Closure / Foreclosure', url: 'https://rzp.io/l/cfl-910055', status: 'Paid' } },
        { id: 'm7', dir: 'auto', sender: 'System Automation', text: 'BR-16 Auto-Closure: Payment confirmed (₹18,600 via Razorpay) and 1-hour inactivity completed. Query QRY-2031 automatically closed.', time: '02/12/2026 01:05 PM' }
      ],
      queries: [
        { id: 'QRY-2031', category: 'Closure', status: 'Auto-Closed', owner: 'Matt Callahan', createdAt: '02/12/2026 11:20 AM', escalated: false, reason: 'Full foreclosure & NOC requested', closureReason: 'Payment confirmed (PAY-7701) + 1-hour inactivity completed (02/12/2026 01:05 PM)' }
      ]
    },
    {
      id: 'CONV-504',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1122',
      customerId: 'CUST-88422',
      customerName: 'Alia Joshi',
      mobile: '+91 98250 11003',
      registered: true,
      assignedTo: 'Natalie Parker',
      assignedRole: 'Collections Follower',
      lastMsgTime: '02/12/2026 03:30 PM',
      inactivityHours: 3,
      hour20Sent: false,
      tags: ['Extension', 'Queries'],
      crm: { loanId: 'LN-904882', nbfc: 'Chinmay Finlease Ltd', product: 'Salary Advance Loan', emiAmount: 5500, overdueAmount: 5500, dpd: 9, bucket: 'Bucket-1', lastPaymentDate: '04/11/2026' },
      summary: { points: 'Customer requested 5-day extension until 7th salary credit and asked for statement of account.', requests: 'Extension until 07/12/2026 and SOA PDF.', pendingActions: 'Generate payment link scheduled for 07/12/2026.' },
      messages: [
        { id: 'm8', dir: 'in', sender: 'Alia Joshi', text: 'Can I get extension till 7th next week? Also please tell me exact balance in statement.', time: '02/12/2026 03:30 PM' }
      ],
      queries: [
        { id: 'QRY-2040', category: 'Extension', status: 'Open', owner: 'Natalie Parker', createdAt: '02/12/2026 03:30 PM', escalated: false, reason: 'Salary extension till 07/12/2026', closureReason: '' },
        { id: 'QRY-2043', category: 'Queries', status: 'Open', owner: 'Natalie Parker', createdAt: '02/12/2026 03:30 PM', escalated: false, reason: 'Loan statement / balance clarification', closureReason: '' }
      ]
    },
    {
      id: 'CONV-505',
      department: 'Sales',
      waBusinessNumber: '+91 79 4800 2211',
      customerId: 'LEAD-44012',
      customerName: 'Ranbir Sengupta',
      mobile: '+91 98250 22001',
      registered: true,
      assignedTo: 'Ryan Gallagher',
      assignedRole: 'Sales CSE',
      lastMsgTime: '02/12/2026 05:10 PM',
      inactivityHours: 1,
      hour20Sent: false,
      tags: ['Queries'],
      crm: { leadId: 'LEAD-44012', source: 'WhatsApp Top-Up Campaign', appliedAmount: 150000, eligibleLimit: 175000, stage: 'Bank Statement KYC', cseName: 'Ryan Gallagher', city: 'Ahmedabad' },
      summary: { points: 'Customer replied to Sales Top-Up campaign asking about ROI and processing fee.', requests: 'Eligibility clarification & tenure breakup.', pendingActions: 'Sales CSE Ryan Gallagher to share 12-month EMI schedule.' },
      messages: [
        { id: 'm9', dir: 'in', sender: 'Ranbir Sengupta', text: 'Saw your pre-approved loan offer. How much EMI for ₹1.5 Lakh for 12 months?', time: '02/12/2026 05:10 PM' }
      ],
      queries: [
        { id: 'QRY-2044', category: 'Queries', status: 'Open', owner: 'Ryan Gallagher', createdAt: '02/12/2026 05:10 PM', escalated: false, reason: 'Sales top-up EMI & ROI inquiry (Routed from Bulk Campaign)', closureReason: '' }
      ]
    },
    {
      id: 'CONV-506',
      department: 'Unregistered',
      waBusinessNumber: '+91 79 4800 1122',
      customerId: 'UNREG-901',
      customerName: 'Unregistered Caller',
      mobile: '+91 99881 44556',
      registered: false,
      assignedTo: 'Auto-Bot (Identity Pending)',
      assignedRole: 'System',
      lastMsgTime: '02/12/2026 05:25 PM',
      inactivityHours: 1,
      hour20Sent: false,
      tags: ['Queries'],
      crm: null,
      summary: { points: 'Unregistered number messaged Collections WhatsApp.', requests: 'Automated registered mobile verification requested per BR-02.', pendingActions: 'Awaiting 10-digit registered mobile reply from customer.' },
      messages: [
        { id: 'm10', dir: 'in', sender: '+91 99881 44556', text: 'Hi I paid my EMI from another number please check.', time: '02/12/2026 05:24 PM' },
        { id: 'm11', dir: 'auto', sender: 'BR-02 Identity Bot', text: 'Welcome to Chinmay Finlease! Your current WhatsApp number is not registered with an active account. Please reply with your 10-digit registered mobile number so we can pull your loan details and connect your officer.', time: '02/12/2026 05:25 PM' }
      ],
      queries: [
        { id: 'QRY-2045', category: 'Queries', status: 'Pending Action', owner: 'Auto-Bot (Identity Pending)', createdAt: '02/12/2026 05:25 PM', escalated: false, reason: 'Unregistered customer identity verification pending', closureReason: '' }
      ]
    },
    {
      id: 'CONV-507',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1133',
      customerId: 'CUST-88430',
      customerName: 'Akshay Menon',
      mobile: '+91 98250 11005',
      registered: true,
      assignedTo: 'Natalie Parker',
      assignedRole: 'Collections Follower',
      lastMsgTime: '03/12/2026 11:15 AM',
      inactivityHours: 4,
      hour20Sent: false,
      tags: ['Settlement', 'Extension'],
      crm: { loanId: 'LN-908114', nbfc: 'Chinmay Finlease Ltd', product: 'Business Loan', emiAmount: 18500, overdueAmount: 55500, dpd: 68, bucket: 'SMA-2', lastPaymentDate: '25/09/2026' },
      summary: { points: 'Customer requested 2-tranche OTS settlement and asked to extend payment window until Friday.', requests: 'OTS approval for ₹44,000; extension till 05/12/2026.', pendingActions: 'Manager Robert Mercer Jr. to approve OTS offer.' },
      messages: [
        { id: 'm12', dir: 'out', sender: 'Natalie Parker', text: 'Dear Akshay ji, your Loan LN-908114 has ₹55,500 overdue (68 DPD). We can evaluate a settlement plan if closed this week.', time: '03/12/2026 10:40 AM', status: 'read' },
        { id: 'm13', dir: 'in', sender: 'Akshay Menon', text: 'Yes please approve one time settlement for ₹44,000 and give extension till Friday to arrange funds.', time: '03/12/2026 11:15 AM' }
      ],
      queries: [
        { id: 'QRY-2046', category: 'Settlement', status: 'Escalated', owner: 'Robert Mercer Jr. (Manager)', createdAt: '03/12/2026 11:15 AM', escalated: true, reason: 'OTS proposal ₹44,000 against ₹55,500 overdue', closureReason: '' },
        { id: 'QRY-2047', category: 'Extension', status: 'Open', owner: 'Natalie Parker', createdAt: '03/12/2026 11:15 AM', escalated: false, reason: 'Requested grace extension until Friday 05/12/2026', closureReason: '' }
      ]
    },
    {
      id: 'CONV-508',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1122',
      customerId: 'CUST-88438',
      customerName: 'Priyanka Nair',
      mobile: '+91 98250 11006',
      registered: true,
      assignedTo: 'Matt Callahan',
      assignedRole: 'Collections Follower',
      lastMsgTime: '03/12/2026 12:20 PM',
      inactivityHours: 3,
      hour20Sent: false,
      tags: ['Waiver', 'Closure'],
      crm: { loanId: 'LN-912340', nbfc: 'Chinmay Finlease Ltd', product: 'Personal Loan', emiAmount: 9800, overdueAmount: 29400, dpd: 19, bucket: 'SMA-1', lastPaymentDate: '14/10/2026' },
      summary: { points: 'Customer wants to foreclose loan today if bounce charges are waived.', requests: '₹1,200 bounce penalty waiver & immediate full closure link.', pendingActions: 'TL Chris Bradley to approve waiver; share closure link.' },
      messages: [
        { id: 'm14', dir: 'in', sender: 'Priyanka Nair', text: 'I want full loan closure today. Please grant bounce penalty waiver of ₹1,200 and send link.', time: '03/12/2026 12:20 PM' }
      ],
      queries: [
        { id: 'QRY-2048', category: 'Waiver', status: 'Escalated', owner: 'Chris Bradley (Team Leader)', createdAt: '03/12/2026 12:20 PM', escalated: true, reason: '₹1,200 bounce penalty waiver requested prior to foreclosure', closureReason: '' },
        { id: 'QRY-2049', category: 'Closure', status: 'Pending Action', owner: 'Matt Callahan', createdAt: '03/12/2026 12:20 PM', escalated: false, reason: 'Full foreclosure quote & NOC confirmation needed', closureReason: '' }
      ]
    },
    {
      id: 'CONV-509',
      department: 'Sales',
      waBusinessNumber: '+91 79 4800 2211',
      customerId: 'LEAD-44019',
      customerName: 'Hrithik Bansal',
      mobile: '+91 98250 22002',
      registered: true,
      assignedTo: 'Ryan Gallagher',
      assignedRole: 'Sales CSE',
      lastMsgTime: '03/12/2026 01:45 PM',
      inactivityHours: 2,
      hour20Sent: false,
      tags: ['Queries', 'Part Payment'],
      crm: { leadId: 'LEAD-44019', source: 'Pre-Approved WhatsApp Blast', appliedAmount: 300000, eligibleLimit: 350000, stage: 'Sanction & E-Sign', cseName: 'Ryan Gallagher', city: 'Mumbai' },
      summary: { points: 'Sales applicant asking about zero-fee part payment rules and sanction schedule.', requests: 'Clarification on part payment lock-in & disbursal TAT.', pendingActions: 'Sales CSE Ryan Gallagher to send sanction FAQ.' },
      messages: [
        { id: 'm15', dir: 'out', sender: 'Ryan Gallagher', text: 'Hi Hrithik ji, your ₹3,00,000 loan is sanctioned! Please review the e-sign link sent to your WhatsApp.', time: '03/12/2026 01:10 PM', status: 'read' },
        { id: 'm16', dir: 'in', sender: 'Hrithik Bansal', text: 'Thanks! Just wanted to clarify if part payment is allowed after 3 EMIs and when funds will credit?', time: '03/12/2026 01:45 PM' }
      ],
      queries: [
        { id: 'QRY-2050', category: 'Queries', status: 'Open', owner: 'Ryan Gallagher', createdAt: '03/12/2026 01:45 PM', escalated: false, reason: 'Sales sanction & disbursal TAT clarification', closureReason: '' },
        { id: 'QRY-2051', category: 'Part Payment', status: 'Open', owner: 'Ryan Gallagher', createdAt: '03/12/2026 01:45 PM', escalated: false, reason: 'Pre-disbursal part payment policy inquiry', closureReason: '' }
      ]
    },
    {
      id: 'CONV-510',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1133',
      customerId: 'CUST-88445',
      customerName: 'Kareena Oberoi',
      mobile: '+91 98250 11007',
      registered: true,
      assignedTo: 'Matt Callahan',
      assignedRole: 'Collections Follower',
      lastMsgTime: '03/12/2026 02:35 PM',
      inactivityHours: 1,
      hour20Sent: false,
      tags: ['Legal', 'Waiver', 'Queries'],
      crm: { loanId: 'LN-899412', nbfc: 'Chinmay Finlease Ltd', product: 'Personal Loan', emiAmount: 12400, overdueAmount: 49600, dpd: 108, bucket: 'NPA / Legal', lastPaymentDate: '08/08/2026' },
      summary: { points: 'Customer questioned arbitration notice, asked for full statement, and requested interest waiver.', requests: 'Copy of SOA, legal hold, and interest waiver.', pendingActions: 'Legal Officer Angelina Mercer & Follower Matt Callahan coordinating response.' },
      messages: [
        { id: 'm17', dir: 'in', sender: 'Kareena Oberoi', text: 'Please clarify legal arbitration email I received. Also send updated statement and check if interest waiver is possible.', time: '03/12/2026 02:35 PM' }
      ],
      queries: [
        { id: 'QRY-2052', category: 'Legal', status: 'Escalated', owner: 'Angelina Mercer (Legal Officer)', createdAt: '03/12/2026 02:35 PM', escalated: true, reason: 'Arbitration notice clarification requested', closureReason: '' },
        { id: 'QRY-2053', category: 'Waiver', status: 'Escalated', owner: 'Chris Bradley (Team Leader)', createdAt: '03/12/2026 02:35 PM', escalated: true, reason: 'Overdue interest waiver evaluation', closureReason: '' },
        { id: 'QRY-2054', category: 'Queries', status: 'Open', owner: 'Matt Callahan', createdAt: '03/12/2026 02:35 PM', escalated: false, reason: 'Updated Statement of Account (SOA) requested', closureReason: '' }
      ]
    },
    {
      id: 'CONV-511',
      department: 'Sales',
      waBusinessNumber: '+91 79 4800 2211',
      customerId: 'LEAD-44028',
      customerName: 'Varun Sood',
      mobile: '+91 98250 22003',
      registered: true,
      assignedTo: 'Ryan Gallagher',
      assignedRole: 'Sales CSE',
      lastMsgTime: '03/12/2026 03:10 PM',
      inactivityHours: 1,
      hour20Sent: false,
      tags: ['Extension', 'Queries'],
      crm: { leadId: 'LEAD-44028', source: 'Website Loan Funnel', appliedAmount: 120000, eligibleLimit: 120000, stage: 'Income Docs Pending', cseName: 'Ryan Gallagher', city: 'Pune' },
      summary: { points: 'Lead asked to extend KYC document upload window by 4 days and clarified net payout.', requests: 'Upload extension & net disbursement breakdown.', pendingActions: 'Sales CSE to share fee breakup and extend link expiry.' },
      messages: [
        { id: 'm18', dir: 'in', sender: 'Varun Sood', text: 'Can I get extension till Monday to upload latest bank statement? Also clarify net credited amount.', time: '03/12/2026 03:10 PM' }
      ],
      queries: [
        { id: 'QRY-2055', category: 'Extension', status: 'Open', owner: 'Ryan Gallagher', createdAt: '03/12/2026 03:10 PM', escalated: false, reason: '4-day bank statement upload extension', closureReason: '' },
        { id: 'QRY-2056', category: 'Queries', status: 'Open', owner: 'Ryan Gallagher', createdAt: '03/12/2026 03:10 PM', escalated: false, reason: 'Processing fee & net disbursement breakdown', closureReason: '' }
      ]
    },
    {
      id: 'CONV-512',
      department: 'Collections',
      waBusinessNumber: '+91 79 4800 1122',
      customerId: 'CUST-88451',
      customerName: 'Vicky Mehta',
      mobile: '+91 98250 11008',
      registered: true,
      assignedTo: 'Natalie Parker',
      assignedRole: 'Collections Follower',
      lastMsgTime: '03/12/2026 03:55 PM',
      inactivityHours: 1,
      hour20Sent: false,
      tags: ['Part Payment', 'Queries'],
      crm: { loanId: 'LN-907731', nbfc: 'Chinmay Finlease Ltd', product: 'Salary Advance Loan', emiAmount: 7200, overdueAmount: 14400, dpd: 12, bucket: 'Bucket-1', lastPaymentDate: '20/10/2026' },
      summary: { points: 'Customer received ₹5,000 part payment link and asked for updated remaining balance.', requests: 'Part payment link confirmation + remaining balance check.', pendingActions: 'Monitor PAY-7702 payment confirmation & run BR-16 auto-close.' },
      messages: [
        { id: 'm19', dir: 'in', sender: 'Vicky Mehta', text: 'Please share link for ₹5,000 part payment now and let me know remaining balance.', time: '03/12/2026 03:50 PM' },
        { id: 'm20', dir: 'out', sender: 'Natalie Parker', text: 'Sure Vicky ji, here is your secure ₹5,000 part payment link. Remaining overdue will be ₹9,400.', time: '03/12/2026 03:55 PM', status: 'read', paymentLink: { id: 'PAY-7702', amount: 5000, gateway: 'Cashfree', purpose: 'Part Payment', url: 'https://cashfree.pay/cfl/ln-907731-pay-7702', status: 'Pending' } }
      ],
      queries: [
        { id: 'QRY-2057', category: 'Part Payment', status: 'Pending Action', owner: 'Natalie Parker', createdAt: '03/12/2026 03:55 PM', escalated: false, reason: '₹5,000 part payment link PAY-7702 pending confirmation', closureReason: '' },
        { id: 'QRY-2058', category: 'Queries', status: 'Open', owner: 'Natalie Parker', createdAt: '03/12/2026 03:55 PM', escalated: false, reason: 'Remaining loan overdue balance clarification', closureReason: '' }
      ]
    }
  ];

  const INITIAL_CAMPAIGNS = [
    { id: 'CMP-301', name: 'Dec SMA-1 Overdue Reminder Batch', department: 'Collections', waNumber: '+91 79 4800 1122', sentCount: 1240, delivered: 1218, replied: 86, ticketsCreatedOnSend: 0, targetCustomer: 'Shah Rukh Shaikh', targetFollower: 'Natalie Parker', sampleReply: 'I want to do part payment and waiver for late charges.' },
    { id: 'CMP-302', name: 'Pre-Approved Instant Top-Up Offer', department: 'Sales', waNumber: '+91 79 4800 2211', sentCount: 850, delivered: 834, replied: 64, ticketsCreatedOnSend: 0, targetCustomer: 'Ranbir Sengupta', targetFollower: 'Ryan Gallagher', sampleReply: 'Please clarify EMI schedule and loan balance eligibility.' }
  ];

  const INITIAL_ESCALATIONS = [
    { id: 'ESC-401', queryId: 'QRY-2042', convId: 'CONV-501', customerName: 'Shah Rukh Shaikh', loanId: 'LN-902411', category: 'Waiver', prevOwner: 'Natalie Parker (Collections Follower)', currentOwner: 'Chris Bradley (Team Leader)', status: 'Pending Approval', reason: '50% late fee waiver requested with part payment', time: '02/12/2026 05:43 PM' },
    { id: 'ESC-402', queryId: 'QRY-2038', convId: 'CONV-502', customerName: 'Salman Pathan', loanId: 'LN-875320', category: 'Legal', prevOwner: 'Natalie Parker (Collections Follower)', currentOwner: 'Angelina Mercer (Legal Officer)', status: 'Pending Approval', reason: 'Legal arbitration notice query + OTS settlement request', time: '02/12/2026 04:20 PM' },
    { id: 'ESC-403', queryId: 'QRY-2046', convId: 'CONV-507', customerName: 'Akshay Menon', loanId: 'LN-908114', category: 'Settlement', prevOwner: 'Natalie Parker (Collections Follower)', currentOwner: 'Robert Mercer Jr. (Manager)', status: 'Pending Approval', reason: 'OTS proposal ₹44,000 against ₹55,500 overdue', time: '03/12/2026 11:16 AM' },
    { id: 'ESC-404', queryId: 'QRY-2048', convId: 'CONV-508', customerName: 'Priyanka Nair', loanId: 'LN-912340', category: 'Waiver', prevOwner: 'Matt Callahan (Collections Follower)', currentOwner: 'Chris Bradley (Team Leader)', status: 'Pending Approval', reason: '₹1,200 bounce charge waiver prior to foreclosure', time: '03/12/2026 12:21 PM' },
    { id: 'ESC-405', queryId: 'QRY-2052', convId: 'CONV-510', customerName: 'Kareena Oberoi', loanId: 'LN-899412', category: 'Legal', prevOwner: 'Matt Callahan (Collections Follower)', currentOwner: 'Angelina Mercer (Legal Officer)', status: 'Pending Approval', reason: 'Arbitration notice clarification + interest waiver', time: '03/12/2026 02:36 PM' }
  ];

  const INITIAL_PAYMENT_LINKS = [
    { id: 'PAY-7701', convId: 'CONV-503', customerName: 'Deepika Kulkarni', loanId: 'LN-910055', amount: 18600, purpose: 'Full Loan Closure / Foreclosure', gateway: 'Razorpay', url: 'https://rzp.io/l/cfl-910055', status: 'Paid', sentBy: 'Matt Callahan', time: '02/12/2026 11:25 AM' },
    { id: 'PAY-7702', convId: 'CONV-512', customerName: 'Vicky Mehta', loanId: 'LN-907731', amount: 5000, purpose: 'Part Payment', gateway: 'Cashfree', url: 'https://cashfree.pay/cfl/ln-907731-pay-7702', status: 'Pending', sentBy: 'Natalie Parker', time: '03/12/2026 03:55 PM' }
  ];

  const INITIAL_AUDIT_LOGS = [
    { time: '02/12/2026 05:43 PM', actor: 'Keyword Auto-Tagger', action: 'Auto-Tagged & Query Created', target: 'Shah Rukh Shaikh (LN-902411)', details: 'Detected [Part Payment, Waiver] -> Spawned QRY-2041 & QRY-2042 (BR-04/BR-05)' },
    { time: '02/12/2026 05:25 PM', actor: 'BR-02 Identity Bot', action: 'Automated Unregistered Reply', target: '+91 99881 44556', details: 'Prompted unregistered number to provide 10-digit registered mobile' },
    { time: '02/12/2026 04:20 PM', actor: 'Natalie Parker', action: 'Escalated Query', target: 'QRY-2038 (Salman Pathan)', details: 'Natalie Parker -> Angelina Mercer (Legal Officer) for Legal Notice & Settlement' },
    { time: '02/12/2026 01:05 PM', actor: 'BR-16 Auto-Closure Engine', action: 'Auto-Closed Query', target: 'QRY-2031 (Deepika Kulkarni)', details: 'Payment PAY-7701 Confirmed + 1hr Inactivity Completed' }
  ];

  class OutboundOmniApp {
    constructor() {
      this.waNumbers = JSON.parse(JSON.stringify(INITIAL_WA_NUMBERS));
      this.followers = JSON.parse(JSON.stringify(INITIAL_FOLLOWERS));
      this.templates = JSON.parse(JSON.stringify(INITIAL_TEMPLATES));
      this.conversations = JSON.parse(JSON.stringify(INITIAL_CONVERSATIONS));
      this.campaigns = JSON.parse(JSON.stringify(INITIAL_CAMPAIGNS));
      this.escalations = JSON.parse(JSON.stringify(INITIAL_ESCALATIONS));
      this.paymentLinks = JSON.parse(JSON.stringify(INITIAL_PAYMENT_LINKS));
      this.auditLogs = JSON.parse(JSON.stringify(INITIAL_AUDIT_LOGS));

      this.activeTab = 'all'; // Matches Inbound Omni default "All" view
      this.activeConvId = 'CONV-501';
      this.openConvIds = ['CONV-501', 'CONV-502', 'CONV-504', 'CONV-505'];
      this.activeConvSubtab = 'conversation';
      this.currentRole = 'manager';
      this.msg91SyncedNew = false;
      this.initialized = false;
    }

    init() {
      if (!this.initialized) {
        this.initialized = true;
      }
      this.switchTab(this.activeTab || 'all');
    }

    getRoleProfile() {
      const map = {
        manager: { name: 'Robert Mercer Jr.', label: 'Manager', allowedDepts: ['Collections', 'Sales', 'Unregistered'], canManageTemplates: true, canEditTags: true, canSeeLegal: true, canReassign: true },
        tl: { name: 'Chris Bradley', label: 'Team Leader', allowedDepts: ['Collections', 'Sales', 'Unregistered'], canManageTemplates: true, canEditTags: true, canSeeLegal: true, canReassign: true },
        collections_follower: { name: 'Natalie Parker', label: 'Collections Follower', allowedDepts: ['Collections', 'Unregistered'], canManageTemplates: false, canEditTags: false, canSeeLegal: false, canReassign: false },
        sales_cse: { name: 'Ryan Gallagher', label: 'Sales CSE', allowedDepts: ['Sales'], canManageTemplates: false, canEditTags: false, canSeeLegal: false, canReassign: false },
        legal_officer: { name: 'Angelina Mercer', label: 'Legal Officer', allowedDepts: ['Collections'], legalOnly: true, canManageTemplates: false, canEditTags: true, canSeeLegal: true, canReassign: true }
      };
      return map[this.currentRole] || map.manager;
    }

    getVisibleConversations() {
      const role = this.getRoleProfile();
      return this.conversations.filter(c => {
        if (!role.allowedDepts.includes(c.department)) return false;
        if (role.legalOnly && !c.tags.includes('Legal')) return false;
        if (this.currentRole === 'collections_follower' && c.department === 'Collections' && c.assignedTo !== role.name && c.tags.includes('Legal')) return false;
        return true;
      });
    }

    getActiveConv() {
      const vis = this.getVisibleConversations();
      return vis.find(c => c.id === this.activeConvId) || vis[0] || null;
    }

    changeRole(roleKey) {
      this.currentRole = roleKey;
      const role = this.getRoleProfile();
      const visible = this.getVisibleConversations();
      if (visible.length > 0 && !visible.some(c => c.id === this.activeConvId)) {
        this.activeConvId = visible[0].id;
      }
      this.addAudit(role.name, 'Role Context Switched', 'RBAC (BR-17)', `Active view scoped to ${role.label}`);
      this.renderCurrentView();
      if (typeof showToast === 'function') showToast(`Access scoped to: ${role.label} (${role.name})`);
    }

    switchTab(tabName) {
      this.activeTab = tabName;
      document.querySelectorAll('#ooSubtabsGroup .omni-tab-pill').forEach(btn => btn.classList.remove('active'));
      const pillId = tabName === 'detail' ? 'ooTab-all' : `ooTab-${tabName}`;
      const activePill = document.getElementById(pillId);
      if (activePill) activePill.classList.add('active');

      document.querySelectorAll('#outbound-omni-view .oo-subview').forEach(v => v.classList.remove('active'));

      if (tabName === 'my' || tabName === 'all') {
        document.getElementById('ooView-list')?.classList.add('active');
      } else if (tabName === 'detail') {
        document.getElementById('ooView-detail')?.classList.add('active');
      } else if (tabName === 'customers') {
        document.getElementById('ooView-customers')?.classList.add('active');
      } else if (tabName === 'team') {
        document.getElementById('ooView-team')?.classList.add('active');
      } else if (tabName === 'templates') {
        document.getElementById('ooView-templates')?.classList.add('active');
      } else if (tabName === 'reports') {
        document.getElementById('ooView-reports')?.classList.add('active');
      }

      this.renderCurrentView();
      if (window.lucide) window.lucide.createIcons();
    }

    openDetail(convId) {
      if (convId) {
        this.activeConvId = convId;
        if (!this.openConvIds.includes(convId)) {
          this.openConvIds.unshift(convId);
          if (this.openConvIds.length > 8) this.openConvIds.pop();
        }
      }
      this.switchTab('detail');
    }

    closeOpenTab(convId, ev) {
      if (ev) ev.stopPropagation();
      this.openConvIds = this.openConvIds.filter(id => id !== convId);
      if (this.activeConvId === convId) {
        if (this.openConvIds.length > 0) {
          this.activeConvId = this.openConvIds[0];
        } else {
          this.switchTab('all');
          return;
        }
      }
      this.renderDetailView();
    }

    switchConvSubtab(sub) {
      this.activeConvSubtab = sub;
      ['ooSubConv', 'ooSubQueries', 'ooSubSummary', 'ooSubActivity'].forEach(id => {
        document.getElementById(id)?.classList.remove('active');
      });
      const map = { conversation: 'ooSubConv', queries: 'ooSubQueries', summary: 'ooSubSummary', activity: 'ooSubActivity' };
      document.getElementById(map[sub])?.classList.add('active');
      this.renderDetailConvBody();
    }

    renderCurrentView() {
      this.updateBadges();
      if (this.activeTab === 'my' || this.activeTab === 'all') {
        this.renderListTable();
      } else if (this.activeTab === 'detail') {
        this.renderDetailView();
      } else if (this.activeTab === 'customers') {
        this.renderCustomersView();
      } else if (this.activeTab === 'team') {
        this.renderTeamStatusView();
      } else if (this.activeTab === 'templates') {
        this.renderTemplatesAndCampaignsView();
      } else if (this.activeTab === 'reports') {
        this.renderReportsAndAuditView();
      }
    }

    updateBadges() {
      const vis = this.getVisibleConversations();
      const badge = document.getElementById('railOutboundOmniBadge');
      if (badge) badge.textContent = vis.length;
    }

    getTagClass(cat) {
      const rule = KEYWORD_RULES.find(r => r.category === cat);
      return rule ? rule.tagClass : 'oo-tag-queries';
    }

    toggleListFilterBar() {
      const fb = document.getElementById('ooListFilterbar');
      const btn = document.getElementById('ooFilterToggleBtn');
      if (!fb) return;
      const show = fb.style.display === 'none' || fb.style.display === '';
      fb.style.display = show ? 'flex' : 'none';
      if (btn) btn.classList.toggle('active', show);
    }

    resetListFilters() {
      ['ooListDeptFilter', 'ooListCatFilter', 'ooListQueryStatusFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = 'All';
      });
      const s = document.getElementById('ooListSearch');
      if (s) s.value = '';
      this.renderListTable();
    }

    renderListTable() {
      const role = this.getRoleProfile();
      const titleEl = document.getElementById('ooListTitle');
      const subEl = document.getElementById('ooListSub');
      if (titleEl && subEl) {
        if (this.activeTab === 'my') {
          titleEl.textContent = `My queue (${role.name})`;
          subEl.textContent = `Direct WhatsApp customer conversations assigned to ${role.name} — no manual ticket creation required`;
        } else {
          titleEl.textContent = 'All conversations';
          subEl.textContent = 'Full visibility across Sales & Collections Outbound WhatsApp conversations and auto-tracked queries';
        }
      }

      let items = this.getVisibleConversations();
      if (this.activeTab === 'my') {
        items = items.filter(c => c.assignedTo === role.name || c.queries.some(q => q.owner.includes(role.name)));
      }

      const q = (document.getElementById('ooListSearch')?.value || '').toLowerCase().trim();
      const deptF = document.getElementById('ooListDeptFilter')?.value || 'All';
      const catF = document.getElementById('ooListCatFilter')?.value || 'All';
      const qStatusF = document.getElementById('ooListQueryStatusFilter')?.value || 'All';

      if (deptF !== 'All') items = items.filter(c => c.department === deptF);
      if (catF !== 'All') items = items.filter(c => c.tags.includes(catF));
      if (qStatusF !== 'All') {
        items = items.filter(c => {
          if (qStatusF === 'Closed') return c.queries.every(x => x.status.includes('Closed'));
          if (qStatusF === 'Escalated') return c.queries.some(x => x.status === 'Escalated');
          return c.queries.some(x => x.status === 'Open' || x.status === 'Pending Action' || x.status === 'Reopened');
        });
      }
      if (q) {
        items = items.filter(c =>
          c.customerName.toLowerCase().includes(q) ||
          c.mobile.toLowerCase().includes(q) ||
          (c.crm?.loanId || c.crm?.leadId || '').toLowerCase().includes(q) ||
          c.tags.some(t => t.toLowerCase().includes(q))
        );
      }

      // Render native .dept-breakdown-card across keyword categories
      const bdEl = document.getElementById('ooBreakdownCard');
      if (bdEl) {
        const visAll = this.getVisibleConversations();
        const colCount = visAll.filter(c => c.department === 'Collections').length;
        const salCount = visAll.filter(c => c.department === 'Sales').length;
        const escCount = visAll.reduce((s, c) => s + c.queries.filter(x => x.status === 'Escalated').length, 0);
        const closedCount = visAll.reduce((s, c) => s + c.queries.filter(x => x.status.includes('Closed')).length, 0);
        bdEl.innerHTML = `
          <div class="db-dept-row">
            <div class="db-lbl-pill">Outbound WA <span class="db-info-icon" title="Live Sales & Collections WhatsApp summary">ⓘ</span></div>
            <div class="db-dept-title">${deptF === 'All' ? 'COLLECTIONS & SALES' : deptF.toUpperCase()}</div>
          </div>
          <div class="db-channels-grid">
            <div class="db-chan-col db-chan-whatsapp" style="cursor:pointer;" onclick="document.getElementById('ooListDeptFilter').value='Collections'; outboundOmniApp.renderListTable();">
              <div class="db-chan-head">Collections WA : <span>${colCount}</span></div>
              <div class="db-pri-row"><span>Active Chats: <b>${colCount}</b></span><span>Escalated: <b>${escCount}</b></span></div>
            </div>
            <div class="db-chan-col db-chan-email" style="cursor:pointer;" onclick="document.getElementById('ooListDeptFilter').value='Sales'; outboundOmniApp.renderListTable();">
              <div class="db-chan-head">Sales WA : <span>${salCount}</span></div>
              <div class="db-pri-row"><span>Active Leads: <b>${salCount}</b></span><span>Auto-Closed: <b>${closedCount}</b></span></div>
            </div>
            <div class="db-chan-col db-chan-chat" style="cursor:pointer;" onclick="document.getElementById('ooListCatFilter').value='Settlement'; outboundOmniApp.renderListTable();">
              <div class="db-chan-head">Settlement &amp; Waiver : <span>${visAll.filter(c => c.tags.includes('Settlement') || c.tags.includes('Waiver')).length}</span></div>
              <div class="db-pri-row"><span>Settlement: <b>${visAll.filter(c => c.tags.includes('Settlement')).length}</b></span><span>Waiver: <b>${visAll.filter(c => c.tags.includes('Waiver')).length}</b></span></div>
            </div>
            <div class="db-chan-col db-chan-sms" style="cursor:pointer;" onclick="document.getElementById('ooListCatFilter').value='Legal'; outboundOmniApp.renderListTable();">
              <div class="db-chan-head">Legal &amp; Closure : <span>${visAll.filter(c => c.tags.includes('Legal') || c.tags.includes('Closure')).length}</span></div>
              <div class="db-pri-row"><span>Legal: <b>${visAll.filter(c => c.tags.includes('Legal')).length}</b></span><span>Closure: <b>${visAll.filter(c => c.tags.includes('Closure')).length}</b></span></div>
            </div>
          </div>
        `;
      }

      const tbody = document.getElementById('ooListTableBody');
      if (!tbody) return;
      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px; color:#64748B;">No conversations match the current role &amp; filters.</td></tr>`;
        return;
      }

      tbody.innerHTML = items.map(c => {
        const openQs = c.queries.filter(q => !q.status.includes('Closed')).length;
        const hasEsc = c.queries.some(q => q.status === 'Escalated');
        const statusBadge = hasEsc
          ? `<span class="badge b-high">Escalated</span>`
          : openQs > 0
            ? `<span class="badge b-assigned">${openQs} Open Qry</span>`
            : `<span class="badge b-closed">Resolved</span>`;

        return `
          <tr onclick="outboundOmniApp.openDetail('${c.id}')" style="cursor:pointer;">
            <td>
              <div class="subj">${this.esc(c.customerName)}</div>
              <div class="sub">${this.esc(c.mobile)} · ${this.esc(c.crm?.loanId || c.crm?.leadId || 'Unregistered')}</div>
            </td>
            <td>
              <span class="oo-tag ${c.department === 'Collections' ? 'oo-tag-dept-collections' : c.department === 'Sales' ? 'oo-tag-dept-sales' : 'oo-tag-unregistered'}">${this.esc(c.department)}</span>
              <div class="sub" style="margin-top:3px;">${this.esc(c.waBusinessNumber)}</div>
            </td>
            <td>
              <div style="display:flex; gap:4px; flex-wrap:wrap;">
                ${c.tags.map(t => `<span class="oo-tag ${this.getTagClass(t)}">${this.esc(t)}</span>`).join('')}
              </div>
            </td>
            <td>
              ${c.queries.map(q => `<div style="font-size:11.5px;"><b>${this.esc(q.id)}</b> · ${this.esc(q.category)} <span style="color:#64748B;">(${this.esc(q.status)})</span></div>`).join('')}
            </td>
            <td>
              <div>${this.esc(c.assignedTo)}</div>
              <div class="sub">${this.esc(c.assignedRole)}</div>
            </td>
            <td style="max-width:260px;">
              <div style="font-size:12px; color:#0F172A; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${this.esc(c.summary.points)}</div>
              <div class="sub">${this.esc(c.lastMsgTime)}</div>
            </td>
            <td>${statusBadge}</td>
          </tr>
        `;
      }).join('');
    }

    /* =======================================================
       3-PANE DETAIL CONVERSATION VIEW (Matches Inbound #view-detail)
       ======================================================= */
    renderDetailView() {
      this.renderDetailList();
      this.renderOpenTabs();
      this.renderDetailHeader();
      this.renderDetailConvBody();
      this.renderPropsPanel();
    }

    renderDetailList() {
      const container = document.getElementById('ooDetailListItems');
      if (!container) return;
      const q = (document.getElementById('ooDetailSearch')?.value || '').toLowerCase().trim();
      const deptQ = document.getElementById('ooDetailDeptQuick')?.value || 'All';

      let items = this.getVisibleConversations();
      if (deptQ !== 'All') items = items.filter(c => c.department === deptQ);
      if (q) {
        items = items.filter(c =>
          c.customerName.toLowerCase().includes(q) ||
          c.mobile.toLowerCase().includes(q) ||
          c.tags.some(t => t.toLowerCase().includes(q))
        );
      }

      container.innerHTML = items.map(c => {
        const openCount = c.queries.filter(x => !x.status.includes('Closed')).length;
        return `
          <div class="dl-item ${c.id === this.activeConvId ? 'active' : ''}" onclick="outboundOmniApp.openDetail('${c.id}')">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <strong style="font-size:12px; color:#0F172A;">${this.esc(c.customerName)}</strong>
              <span style="font-size:10px; font-weight:700; color:${openCount > 0 ? '#B45309' : '#059669'};">${openCount > 0 ? `${openCount} Open` : 'Resolved'}</span>
            </div>
            <div style="font-size:11px; color:#64748B; margin-bottom:5px;">
              ${this.esc(c.department)} · ${this.esc(c.mobile)}
            </div>
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              ${c.tags.map(t => `<span class="oo-tag ${this.getTagClass(t)}">${this.esc(t)}</span>`).join('')}
            </div>
          </div>
        `;
      }).join('');
    }

    renderOpenTabs() {
      const tabsEl = document.getElementById('ooOpenTabsList');
      const countEl = document.getElementById('ooTabsCount');
      if (!tabsEl) return;

      const vis = this.getVisibleConversations();
      const openConvs = this.openConvIds.map(id => vis.find(c => c.id === id)).filter(Boolean);
      if (countEl) countEl.textContent = `${openConvs.length}/8`;

      tabsEl.innerHTML = openConvs.map(c => `
        <div class="tck-tab-pill ${c.id === this.activeConvId ? 'active' : ''}" onclick="outboundOmniApp.openDetail('${c.id}')">
          <span>${this.esc(c.customerName)} · ${this.esc(c.crm?.loanId || c.department)}</span>
          <span class="tck-tab-close" onclick="outboundOmniApp.closeOpenTab('${c.id}', event)">×</span>
        </div>
      `).join('');
    }

    renderDetailHeader() {
      const conv = this.getActiveConv();
      const hdr = document.getElementById('ooDetailHeader');
      const hint = document.getElementById('ooSenderNumberHint');
      if (!hdr || !conv) return;

      hdr.innerHTML = `
        <h2 class="conv-clean-title" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span>${this.esc(conv.customerName)}</span>
          ${conv.tags.map(t => `<span class="oo-tag ${this.getTagClass(t)}">${this.esc(t)}</span>`).join('')}
        </h2>
        <div class="conv-clean-meta">
          <div class="conv-user-block">
            <div class="conv-user-avatar-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </div>
            <span class="conv-user-name">${this.esc(conv.mobile)}</span>
            <span class="conv-user-sep">•</span>
            <span class="conv-user-chan">Direct WhatsApp (No Manual Ticket)</span>
          </div>
          <div class="conv-right-badges">
            <span class="conv-ticket-id-tag">${this.esc(conv.crm?.loanId || conv.crm?.leadId || conv.customerId)}</span>
            <span class="conv-source-pill">WA: ${this.esc(conv.waBusinessNumber)}</span>
          </div>
        </div>
      `;
      if (hint) {
        hint.textContent = `Sending via ${conv.department} WA (${conv.waBusinessNumber})`;
      }
    }

    renderDetailConvBody() {
      const conv = this.getActiveConv();
      const body = document.getElementById('ooConvBody');
      const footer = document.getElementById('ooComposerFooter');
      if (!body || !conv) return;

      if (footer) {
        footer.style.display = this.activeConvSubtab === 'conversation' ? 'flex' : 'none';
      }

      if (this.activeConvSubtab === 'conversation') {
        body.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${conv.messages.map(m => {
              const payCard = m.paymentLink ? `
                <div class="oo-pay-card">
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; font-weight:700;">
                    <span>💳 ${this.esc(m.paymentLink.purpose)}</span>
                    <span style="padding:2px 7px; border-radius:99px; font-size:10px; background:${m.paymentLink.status === 'Paid' ? '#DCFCE7' : '#FEF3C7'}; color:${m.paymentLink.status === 'Paid' ? '#166534' : '#92400E'};">
                      ${m.paymentLink.status === 'Paid' ? '✓ Paid' : '⏳ Pending'}
                    </span>
                  </div>
                  <div style="font-size:12px;">Amount: <b>₹${Number(m.paymentLink.amount).toLocaleString('en-IN')}</b> (${this.esc(m.paymentLink.gateway)})</div>
                  <div style="font-size:11px; color:#0369A1; font-family:monospace;">${this.esc(m.paymentLink.url)}</div>
                  ${m.paymentLink.status !== 'Paid' ? `
                    <div style="margin-top:4px;">
                      <button type="button" class="btn btn-primary btn-sm" style="background:#0F5C56; border-color:#0F5C56;" onclick="outboundOmniApp.simulateGatewayPaymentPaid('${m.paymentLink.id}')">
                        ✓ Simulate Gateway Payment Confirmed (BR-09)
                      </button>
                    </div>` : ''}
                </div>
              ` : '';

              return `
                <div class="oo-msg-wrap ${m.dir}">
                  <div class="oo-msg-bubble">
                    <div style="font-size:10.5px; font-weight:700; color:#475569; margin-bottom:3px;">${this.esc(m.sender)}</div>
                    <div>${this.esc(m.text)}</div>
                    ${payCard}
                    <div class="oo-msg-meta">
                      <span>${this.esc(m.time)}</span>
                      ${m.dir === 'out' ? `<span style="color:#0284C7; font-weight:700;">✓✓</span>` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
        body.scrollTop = body.scrollHeight;
      } else if (this.activeConvSubtab === 'queries') {
        const convEscs = this.escalations.filter(e => e.convId === conv.id);
        body.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:13px;">Auto-Detected Queries (${conv.queries.length}) — Zero Manual Ticket Creation (BR-05)</strong>
              <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.runAutoClosureSweep()">⏱️ Run 1hr Auto-Close Check (BR-16)</button>
            </div>
            ${conv.queries.map(q => {
              const isClosed = q.status.includes('Closed');
              return `
                <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; padding:12px 14px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <div style="display:flex; align-items:center; gap:8px;">
                      <strong>${this.esc(q.id)}</strong>
                      <span class="oo-tag ${this.getTagClass(q.category)}">${this.esc(q.category)}</span>
                      <span class="badge ${isClosed ? 'b-closed' : q.escalated ? 'b-high' : 'b-assigned'}">${this.esc(q.status)}</span>
                    </div>
                    <div style="display:flex; gap:6px;">
                      ${!isClosed ? `
                        <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.openEscalateModal('${q.id}')">▲ Escalate / Reassign</button>
                        <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.closeQueryManual('${q.id}')">✓ Close</button>
                      ` : `<button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.reopenQuery('${q.id}')">↻ Reopen</button>`}
                    </div>
                  </div>
                  <div style="font-size:12px; color:#334155; margin-bottom:4px;">${this.esc(q.reason)}</div>
                  <div style="font-size:11px; color:#64748B;">Owner: <b>${this.esc(q.owner)}</b> · Created: ${this.esc(q.createdAt)}</div>
                  ${q.closureReason ? `<div style="margin-top:6px; font-size:11px; color:#065F46; background:#ECFDF5; padding:5px 8px; border-radius:5px;">Closure: ${this.esc(q.closureReason)}</div>` : ''}
                </div>
              `;
            }).join('')}
            ${convEscs.length > 0 ? `
              <div style="margin-top:6px;">
                <strong style="font-size:12.5px;">Escalation &amp; Ownership History (BR-11)</strong>
                ${convEscs.map(e => `
                  <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; padding:10px 12px; margin-top:8px; font-size:12px;">
                    <b>${this.esc(e.queryId)} (${this.esc(e.category)})</b> · Status: <b>${this.esc(e.status)}</b><br>
                    Ownership: ${this.esc(e.prevOwner)} → <b>${this.esc(e.currentOwner)}</b> (${this.esc(e.time)})<br>
                    Reason: ${this.esc(e.reason)}
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      } else if (this.activeConvSubtab === 'summary') {
        body.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:14px;">
            <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; padding:14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <strong style="font-size:13px;">🤖 Automated Conversation Summary (BR-13)</strong>
                <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.regenerateSummary()">↻ Regenerate Summary</button>
              </div>
              <div style="font-size:12.5px; color:#334155; line-height:1.6;">
                <div><b>Key Discussion Points:</b> ${this.esc(conv.summary.points)}</div>
                <div><b>Customer Requests:</b> ${this.esc(conv.summary.requests)}</div>
                <div><b>Pending Actions:</b> ${this.esc(conv.summary.pendingActions)}</div>
              </div>
            </div>
            <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; padding:14px;">
              <strong style="font-size:13px; display:block; margin-bottom:8px;">${conv.department === 'Sales' ? '💼 Sales Lead CRM Details (BR-12)' : '🏦 Collections Loan Account Details (BR-12)'}</strong>
              ${this.renderCrmGridHtml(conv)}
            </div>
          </div>
        `;
      } else {
        const relLogs = this.auditLogs.filter(a => a.target.includes(conv.customerName) || a.target.includes(conv.mobile) || conv.queries.some(q => a.target.includes(q.id)));
        body.innerHTML = `
          <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; overflow:hidden;">
            <table class="tickets">
              <thead><tr><th>Timestamp</th><th>Actor</th><th>Activity</th><th>Details</th></tr></thead>
              <tbody>
                ${relLogs.length === 0 ? `<tr><td colspan="4" style="text-align:center;color:#64748B;">No audit events yet for this customer.</td></tr>` :
                  relLogs.map(a => `<tr><td>${this.esc(a.time)}</td><td><b>${this.esc(a.actor)}</b></td><td>${this.esc(a.action)}</td><td>${this.esc(a.details)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        `;
      }
    }

    renderCrmGridHtml(conv) {
      if (!conv.registered || !conv.crm) {
        return `<div style="font-size:12px; color:#9D174D;">Unregistered customer. Registered mobile request dispatched automatically (BR-02).</div>`;
      }
      if (conv.department === 'Collections') {
        return `
          <div class="oo-kv-grid">
            <div class="oo-kv-item"><label>Loan Account ID</label><div>${this.esc(conv.crm.loanId)}</div></div>
            <div class="oo-kv-item"><label>Product</label><div>${this.esc(conv.crm.product)}</div></div>
            <div class="oo-kv-item"><label>EMI Amount</label><div>₹${Number(conv.crm.emiAmount).toLocaleString('en-IN')}</div></div>
            <div class="oo-kv-item"><label>Overdue</label><div style="color:#B91C1C;">₹${Number(conv.crm.overdueAmount).toLocaleString('en-IN')}</div></div>
            <div class="oo-kv-item"><label>DPD / Bucket</label><div>${conv.crm.dpd}d (${this.esc(conv.crm.bucket)})</div></div>
            <div class="oo-kv-item"><label>Last Paid</label><div>${this.esc(conv.crm.lastPaymentDate)}</div></div>
          </div>`;
      }
      return `
        <div class="oo-kv-grid">
          <div class="oo-kv-item"><label>Lead ID</label><div>${this.esc(conv.crm.leadId)}</div></div>
          <div class="oo-kv-item"><label>Stage</label><div>${this.esc(conv.crm.stage)}</div></div>
          <div class="oo-kv-item"><label>Applied Amount</label><div>₹${Number(conv.crm.appliedAmount).toLocaleString('en-IN')}</div></div>
          <div class="oo-kv-item"><label>Eligible Limit</label><div style="color:#059669;">₹${Number(conv.crm.eligibleLimit).toLocaleString('en-IN')}</div></div>
          <div class="oo-kv-item"><label>Campaign</label><div>${this.esc(conv.crm.source)}</div></div>
          <div class="oo-kv-item"><label>Assigned CSE</label><div>${this.esc(conv.crm.cseName)}</div></div>
        </div>`;
    }

    /* RIGHT PANE: NATIVE TICKET / CONVERSATION PROPERTIES (Matching ref_inbound_detail.png, tailored & simplified for Outbound) */
    renderPropsPanel() {
      const panel = document.getElementById('ooPropsPanel');
      const conv = this.getActiveConv();
      if (!panel || !conv) return;

      const role = this.getRoleProfile();
      const primaryQ = conv.queries[0] || { id: '-', status: 'Open', category: 'Queries', owner: conv.assignedTo };
      const allStatuses = ['Open', 'Pending Action', 'Escalated', 'Closed', 'Auto-Closed', 'Reopened'];
      const assignableStaff = this.followers.filter(f => conv.department === 'Sales' ? (f.dept === 'Sales' || f.dept === 'All') : true);

      panel.innerHTML = `
        <h4 style="margin-top:0;">Conversation Properties</h4>

        <div class="prop-row">
          <label>Ticketing Mode (BR-03)</label>
          <select disabled style="background:#F1F5F9; color:#64748B; cursor:not-allowed;" title="Manual ticket creation disabled for Outbound WhatsApp">
            <option selected>Direct WA (No Manual Ticket)</option>
          </select>
        </div>

        <div class="prop-row">
          <label>Department (Locked to WA Number)</label>
          <select disabled style="background:#F1F5F9; color:#334155; cursor:not-allowed;">
            <option selected>${this.esc(conv.department)}</option>
          </select>
        </div>

        <div class="prop-row">
          <label>WA Business Number (MSG91)</label>
          <input type="text" value="${this.esc(conv.waBusinessNumber)}" disabled style="background:#F1F5F9; color:#334155; cursor:not-allowed;">
        </div>

        <div class="prop-row">
          <label>Active Query (${this.esc(primaryQ.id)}) Status</label>
          <select onchange="outboundOmniApp.updatePrimaryQueryStatus(this.value)">
            ${allStatuses.map(s => `<option value="${s}" ${s === primaryQ.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>

        <div class="prop-row">
          <label>Assigned Follower / CSE</label>
          <select ${!role.canReassign ? 'disabled style="background:#F1F5F9; cursor:not-allowed;"' : ''} onchange="outboundOmniApp.updateAssigneeDirect(this.value)">
            ${assignableStaff.map(f => `<option value="${this.esc(f.name)}" ${f.name === conv.assignedTo ? 'selected' : ''}>${this.esc(f.name)} (${this.esc(f.role)})</option>`).join('')}
          </select>
        </div>

        <div class="prop-row">
          <label>Keyword Categories (BR-04)</label>
          <div style="display:flex; gap:4px; flex-wrap:wrap; padding:4px 0;">
            ${conv.tags.map(t => `<span class="oo-tag ${this.getTagClass(t)}">${this.esc(t)}</span>`).join('')}
            ${role.canEditTags ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px; font-size:10px;" onclick="outboundOmniApp.openTagEditor()">✏️ Edit</button>` : ''}
          </div>
        </div>

        <div class="prop-row">
          <label>Priority / Manual SLA</label>
          <select disabled style="background:#F1F5F9; color:#94A3B8; cursor:not-allowed;" title="Not required for direct Outbound communication">
            <option selected>Disabled (Auto-Tracked)</option>
          </select>
        </div>

        <h4>Outbound Actions</h4>
        <div class="action-grid">
          <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.openEscalateModal('${this.esc(primaryQ.id)}')">▲ Escalate</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.openEscalateModal('${this.esc(primaryQ.id)}')">↻ Reassign</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.closeQueryManual('${this.esc(primaryQ.id)}')">✓ Close</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.runAutoClosureSweep()">⏱ Auto-Close</button>
        </div>

        <h4>${conv.department === 'Sales' ? 'Sales CRM Summary' : 'Collections Loan CRM'}</h4>
        <div class="sla-box">
          ${this.renderCrmGridHtml(conv)}
          <div style="margin-top:8px; padding-top:7px; border-top:1px solid #E2E8F0; font-size:11px; color:#475569;">
            <b>Summary:</b> ${this.esc(conv.summary.points)}
          </div>
        </div>
      `;
    }

    updatePrimaryQueryStatus(newStatus) {
      const conv = this.getActiveConv();
      if (!conv || !conv.queries[0]) return;
      const q = conv.queries[0];
      const role = this.getRoleProfile();
      q.status = newStatus;
      if (newStatus.includes('Closed')) {
        q.closureReason = `Updated to ${newStatus} by ${role.name} (${new Date().toLocaleString('en-GB')})`;
      } else {
        q.closureReason = '';
      }
      this.addAudit(role.name, 'Query Status Changed', `${q.id} (${conv.customerName})`, `Status -> ${newStatus}`);
      this.renderDetailView();
      if (typeof showToast === 'function') showToast(`${q.id} status updated to ${newStatus}`);
    }

    updateAssigneeDirect(newName) {
      const conv = this.getActiveConv();
      if (!conv) return;
      const role = this.getRoleProfile();
      const prev = conv.assignedTo;
      conv.assignedTo = newName;
      conv.queries.forEach(q => {
        if (!q.status.includes('Closed')) q.owner = newName;
      });
      this.addAudit(role.name, 'Follower Reassigned (BR-11)', conv.customerName, `${prev} -> ${newName}`);
      this.renderDetailView();
      if (typeof showToast === 'function') showToast(`Conversation assigned to ${newName}`);
    }

    /* =======================================================
       CUSTOMERS TAB (Matches Inbound #view-customers)
       ======================================================= */
    renderCustomersView() {
      const el = document.getElementById('ooView-customers');
      if (!el) return;
      const vis = this.getVisibleConversations();

      el.innerHTML = `
        <div class="view-header">
          <div>
            <div class="view-title">Customers &amp; Communication History</div>
            <div class="view-sub">Persistent WhatsApp communication history, loan/lead CRM details &amp; automated summaries (BR-12, BR-13)</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.exportReportCSV()">⬇ Export CSV</button>
        </div>
        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden;">
          <table class="tickets">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Loan / Lead ID</th>
                <th>Department</th>
                <th>Loan Stage / Overdue</th>
                <th>Assigned Follower</th>
                <th>Categories</th>
                <th>Last Communication</th>
                <th>Auto Summary</th>
              </tr>
            </thead>
            <tbody>
              ${vis.map(c => `
                <tr onclick="outboundOmniApp.openDetail('${c.id}')" style="cursor:pointer;">
                  <td><a href="#" onclick="event.preventDefault(); outboundOmniApp.openDetail('${c.id}');" style="color:#2563EB; font-weight:700;">${this.esc(c.customerName)}</a></td>
                  <td>${this.esc(c.mobile)}</td>
                  <td><b>${this.esc(c.crm?.loanId || c.crm?.leadId || 'Unregistered')}</b></td>
                  <td><span class="oo-tag ${c.department === 'Collections' ? 'oo-tag-dept-collections' : c.department === 'Sales' ? 'oo-tag-dept-sales' : 'oo-tag-unregistered'}">${this.esc(c.department)}</span></td>
                  <td>${c.crm ? (c.department === 'Collections' ? `${this.esc(c.crm.bucket)} · ₹${Number(c.crm.overdueAmount).toLocaleString('en-IN')}` : `${this.esc(c.crm.stage)} · ₹${Number(c.crm.appliedAmount).toLocaleString('en-IN')}`) : 'Verification Pending'}</td>
                  <td>${this.esc(c.assignedTo)}</td>
                  <td><div style="display:flex;gap:4px;flex-wrap:wrap;">${c.tags.map(t => `<span class="oo-tag ${this.getTagClass(t)}">${this.esc(t)}</span>`).join('')}</div></td>
                  <td style="white-space:nowrap;">${this.esc(c.lastMsgTime)}</td>
                  <td style="max-width:240px; font-size:11.5px; color:#334155;">${this.esc(c.summary.points)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    /* =======================================================
       TEAM STATUS & MSG91 NUMBERS TAB (Matches Inbound #view-team)
       ======================================================= */
    renderTeamStatusView() {
      const el = document.getElementById('ooView-team');
      if (!el) return;

      el.innerHTML = `
        <div class="view-header">
          <div>
            <div class="view-title">Team status &amp; Follower Availability</div>
            <div class="view-sub">Live Online / Busy / Offline availability and active WhatsApp query workload (BR-06)</div>
          </div>
        </div>
        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden; margin-bottom:22px;">
          <table class="tickets">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Status &amp; Duration (BR-06)</th>
                <th>Role / Department</th>
                <th>Active WhatsApp Chats</th>
                <th>Pending Queries</th>
              </tr>
            </thead>
            <tbody>
              ${this.followers.map(f => {
                const chats = this.conversations.filter(c => c.assignedTo === f.name).length;
                const pQs = this.conversations.filter(c => c.assignedTo === f.name).reduce((s, c) => s + c.queries.filter(q => !q.status.includes('Closed')).length, 0);
                return `
                  <tr>
                    <td><b>${this.esc(f.name)}</b></td>
                    <td>
                      <select class="no-enhance" style="border:1px solid #CBD5E1; border-radius:6px; padding:4px 8px; font-size:12px; font-weight:600;" onchange="outboundOmniApp.setFollowerStatus('${f.id}', this.value)">
                        <option value="Online" ${f.status === 'Online' ? 'selected' : ''}>🟢 Online</option>
                        <option value="Busy" ${f.status === 'Busy' ? 'selected' : ''}>🟡 Busy</option>
                        <option value="Offline" ${f.status === 'Offline' ? 'selected' : ''}>⚪ Offline</option>
                      </select>
                      <div class="sub">Since ${this.esc(f.since)}</div>
                    </td>
                    <td>${this.esc(f.role)} (${this.esc(f.dept)})</td>
                    <td><b>${chats}</b> / ${f.maxCapacity}</td>
                    <td><b>${pQs}</b> pending</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <div class="view-header">
          <div>
            <div class="view-title">MSG91 WhatsApp Business Numbers (BR-01)</div>
            <div class="view-sub">Separate WhatsApp numbers for Sales &amp; Collections with automatic MSG91 synchronization</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" style="background:#0F5C56; border-color:#0F5C56;" onclick="outboundOmniApp.syncMsg91Numbers()">🔄 Sync New MSG91 Collections Numbers</button>
        </div>
        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden;">
          <table class="tickets">
            <thead><tr><th>Department</th><th>WhatsApp Number</th><th>Desk Label</th><th>Provider</th><th>Status</th><th>Last Synced</th></tr></thead>
            <tbody>
              ${this.waNumbers.map(n => `
                <tr>
                  <td><span class="oo-tag ${n.department === 'Collections' ? 'oo-tag-dept-collections' : 'oo-tag-dept-sales'}">${this.esc(n.department)}</span></td>
                  <td><b>${this.esc(n.number)}</b></td>
                  <td>${this.esc(n.label)} ${n.isNewSync ? '<span class="oo-tag oo-tag-closure">NEWLY SYNCED</span>' : ''}</td>
                  <td>${this.esc(n.provider)}</td>
                  <td><span class="badge b-closed">Connected</span></td>
                  <td>${this.esc(n.syncedAt)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    setFollowerStatus(fId, status) {
      const f = this.followers.find(x => x.id === fId);
      if (!f) return;
      f.status = status;
      this.addAudit(this.getRoleProfile().name, 'Follower Availability Updated (BR-06)', f.name, `Status -> ${status}`);
      if (typeof showToast === 'function') showToast(`${f.name} availability set to ${status}`);
    }

    /* =======================================================
       TEMPLATES & BULK CAMPAIGNS TAB (BR-07, BR-08, BR-10)
       ======================================================= */
    renderTemplatesAndCampaignsView() {
      const el = document.getElementById('ooView-templates');
      if (!el) return;
      const role = this.getRoleProfile();

      el.innerHTML = `
        <div class="view-header">
          <div>
            <div class="view-title">WhatsApp Message Templates (BR-07 &amp; BR-08)</div>
            <div class="view-sub">Approved &amp; active message templates with department role control</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" style="background:#0F5C56; border-color:#0F5C56;" onclick="outboundOmniApp.openNewTemplateModal()">+ Create WhatsApp Template</button>
        </div>
        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden; margin-bottom:22px;">
          <table class="tickets">
            <thead><tr><th>ID</th><th>Template Name</th><th>Dept</th><th>Category</th><th>Message Content</th><th>Approval</th><th>Active</th><th>Actions</th></tr></thead>
            <tbody>
              ${this.templates.map(t => `
                <tr>
                  <td><b>${this.esc(t.id)}</b></td>
                  <td><b>${this.esc(t.name)}</b><div class="sub">${this.esc(t.updatedBy)}</div></td>
                  <td>${this.esc(t.dept)}</td>
                  <td>${this.esc(t.category)}</td>
                  <td style="max-width:300px; font-size:11.5px;">${this.esc(t.body)}</td>
                  <td><span class="oo-tag ${t.waStatus === 'Approved' ? 'oo-tag-closure' : 'oo-tag-waiver'}">${this.esc(t.waStatus)}</span></td>
                  <td>${t.active ? '<b style="color:#059669;">Active</b>' : '<span style="color:#94A3B8;">Inactive</span>'}</td>
                  <td style="white-space:nowrap;">
                    ${role.canManageTemplates ? `
                      ${t.waStatus !== 'Approved' ? `<button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.approveTemplate('${t.id}')">✓ Approve</button>` : ''}
                      <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.toggleTemplateActive('${t.id}')">${t.active ? 'Deactivate' : 'Activate'}</button>
                    ` : '<span class="sub">Manager/TL Only</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="view-header">
          <div>
            <div class="view-title">Bulk WhatsApp Campaigns &amp; Reply Routing (BR-10)</div>
            <div class="view-sub">Bulk sends create 0 premature records; customer replies route to originating department &amp; assigned officer</div>
          </div>
        </div>
        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden;">
          <table class="tickets">
            <thead><tr><th>Campaign ID</th><th>Campaign Name</th><th>Dept</th><th>WA Number</th><th>Sent / Delivered</th><th>Replies</th><th>Records Created on Send</th><th>Simulate Reply (BR-10)</th></tr></thead>
            <tbody>
              ${this.campaigns.map(c => `
                <tr>
                  <td><b>${this.esc(c.id)}</b></td>
                  <td>${this.esc(c.name)}</td>
                  <td><span class="oo-tag ${c.department === 'Collections' ? 'oo-tag-dept-collections' : 'oo-tag-dept-sales'}">${this.esc(c.department)}</span></td>
                  <td>${this.esc(c.waNumber)}</td>
                  <td>${c.sentCount} / ${c.delivered}</td>
                  <td><b>${c.replied}</b></td>
                  <td><span class="oo-tag oo-tag-closure">0 (No Noise)</span></td>
                  <td><button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.simulateCampaignReply('${c.id}')">📲 Route Reply → ${this.esc(c.targetFollower)}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    /* =======================================================
       REPORTS, ESCALATIONS & AUDIT TAB (BR-09, BR-11, BR-18)
       ======================================================= */
    renderReportsAndAuditView() {
      const el = document.getElementById('ooView-reports');
      if (!el) return;
      const role = this.getRoleProfile();

      el.innerHTML = `
        <div class="view-header">
          <div>
            <div class="view-title">Escalations, Payment Links &amp; Audit Trail (BR-09, BR-11, BR-18)</div>
            <div class="view-sub">Complete operational audit log, approval queue &amp; Excel/CSV export</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" style="background:#0F5C56; border-color:#0F5C56;" onclick="outboundOmniApp.exportReportCSV()">⬇ Export Outbound Report (CSV)</button>
        </div>

        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden; margin-bottom:20px;">
          <div style="padding:12px 16px; border-bottom:1px solid #E2E8F0; font-weight:700; font-size:13px;">🚨 Settlement, Waiver &amp; Legal Escalations (BR-11)</div>
          <table class="tickets">
            <thead><tr><th>Escalation ID</th><th>Query / Category</th><th>Customer</th><th>Previous Owner</th><th>Current Owner</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${this.escalations.map(e => `
                <tr>
                  <td><b>${this.esc(e.id)}</b><div class="sub">${this.esc(e.time)}</div></td>
                  <td><b>${this.esc(e.queryId)}</b> <span class="oo-tag ${this.getTagClass(e.category)}">${this.esc(e.category)}</span></td>
                  <td>${this.esc(e.customerName)}<div class="sub">${this.esc(e.loanId)}</div></td>
                  <td>${this.esc(e.prevOwner)}</td>
                  <td><b>${this.esc(e.currentOwner)}</b></td>
                  <td style="max-width:220px;">${this.esc(e.reason)}</td>
                  <td><span class="oo-tag ${e.status === 'Approved' ? 'oo-tag-closure' : e.status === 'Rejected' ? 'oo-tag-legal' : 'oo-tag-waiver'}">${this.esc(e.status)}</span></td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.openDetail('${e.convId}')">Open Chat</button>
                    ${role.canReassign && e.status === 'Pending Approval' ? `
                      <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.actionEscalation('${e.id}', 'Approved')">✓ Approve</button>
                      <button type="button" class="btn btn-ghost btn-sm" onclick="outboundOmniApp.actionEscalation('${e.id}', 'Rejected')">✕ Reject</button>
                    ` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden; margin-bottom:20px;">
          <div style="padding:12px 16px; border-bottom:1px solid #E2E8F0; font-weight:700; font-size:13px;">💳 Payment Link Generation &amp; Gateway Status (BR-09)</div>
          <table class="tickets">
            <thead><tr><th>Link ID</th><th>Customer</th><th>Loan ID</th><th>Purpose</th><th>Amount</th><th>Gateway</th><th>Status</th><th>Sent By</th></tr></thead>
            <tbody>
              ${this.paymentLinks.map(p => `
                <tr>
                  <td><b>${this.esc(p.id)}</b></td>
                  <td>${this.esc(p.customerName)}</td>
                  <td>${this.esc(p.loanId)}</td>
                  <td>${this.esc(p.purpose)}</td>
                  <td><b>₹${Number(p.amount).toLocaleString('en-IN')}</b></td>
                  <td>${this.esc(p.gateway)}</td>
                  <td><span class="oo-tag ${p.status === 'Paid' ? 'oo-tag-closure' : 'oo-tag-waiver'}">${this.esc(p.status)}</span></td>
                  <td>${this.esc(p.sentBy)} · ${this.esc(p.time)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="table-wrap" style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; overflow:hidden;">
          <div style="padding:12px 16px; border-bottom:1px solid #E2E8F0; font-weight:700; font-size:13px;">📜 Complete Outbound Audit Trail (BR-18)</div>
          <table class="tickets">
            <thead><tr><th>Timestamp</th><th>Actor</th><th>Event</th><th>Target</th><th>Details</th></tr></thead>
            <tbody>
              ${this.auditLogs.map(a => `
                <tr>
                  <td style="white-space:nowrap;">${this.esc(a.time)}</td>
                  <td><b>${this.esc(a.actor)}</b></td>
                  <td>${this.esc(a.action)}</td>
                  <td>${this.esc(a.target)}</td>
                  <td>${this.esc(a.details)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    /* =======================================================
       CORE ACTIONS (BR-01..BR-18)
       ======================================================= */
    detectKeywords(text) {
      const lower = (text || '').toLowerCase();
      const matched = [];
      KEYWORD_RULES.forEach(rule => {
        if (rule.keywords.some(kw => lower.includes(kw))) matched.push(rule.category);
      });
      return matched;
    }

    processMessageKeywordsAndQueries(conv, text, senderLabel) {
      const detected = this.detectKeywords(text);
      if (detected.length === 0) return [];
      const nowStr = new Date().toLocaleString('en-GB');

      detected.forEach(cat => {
        if (!conv.tags.includes(cat)) conv.tags.push(cat);
        const closedMatch = conv.queries.find(q => q.category === cat && q.status.includes('Closed'));
        const openMatch = conv.queries.find(q => q.category === cat && !q.status.includes('Closed'));

        if (closedMatch && !openMatch) {
          closedMatch.status = 'Reopened';
          closedMatch.closureReason = '';
          this.addAudit('BR-16 Query Auto-Engine', 'Reopened Query', `${closedMatch.id} (${conv.customerName})`, `Customer follow-up matched [${cat}]`);
        } else if (!openMatch) {
          const newQid = `QRY-${Math.floor(2100 + Math.random() * 800)}`;
          const autoEsc = (cat === 'Settlement' || cat === 'Waiver' || cat === 'Legal');
          const owner = cat === 'Legal' ? 'Angelina Mercer (Legal Officer)' : (cat === 'Settlement' || cat === 'Waiver') ? 'Chris Bradley (Team Leader)' : conv.assignedTo;

          conv.queries.push({
            id: newQid, category: cat, status: autoEsc ? 'Escalated' : 'Open', owner,
            createdAt: nowStr, escalated: autoEsc, reason: `Auto-detected [${cat}] from ${senderLabel}`, closureReason: ''
          });

          if (autoEsc) {
            this.escalations.unshift({
              id: `ESC-${Math.floor(410 + Math.random() * 500)}`, queryId: newQid, convId: conv.id,
              customerName: conv.customerName, loanId: conv.crm?.loanId || conv.crm?.leadId || '-',
              category: cat, prevOwner: conv.assignedTo, currentOwner: owner,
              status: 'Pending Approval', reason: `Auto-escalation triggered for [${cat}] (BR-11)`, time: nowStr
            });
          }
          this.addAudit('Keyword Auto-Tagger (BR-04/05)', 'Query Auto-Created', `${newQid} · ${conv.customerName}`, `Detected [${cat}] -> Owner: ${owner}`);
        }
      });

      this.regenerateSummary(true);
      return detected;
    }

    checkOutgoingCompliance(val) {
      const lower = (val || '').toLowerCase();
      const found = PROHIBITED_TERMS.find(t => lower.includes(t));
      const alertEl = document.getElementById('ooComplianceAlert');
      const alertTxt = document.getElementById('ooComplianceAlertText');
      const sendBtn = document.getElementById('ooSendBtn');

      if (found) {
        if (alertEl) alertEl.style.display = 'flex';
        if (alertTxt) alertTxt.textContent = `⚠️ Prohibited term "${found}" detected. Sending BLOCKED per RBI & company policy (BR-14).`;
        if (sendBtn) sendBtn.disabled = true;
        return false;
      } else {
        if (alertEl) alertEl.style.display = 'none';
        if (sendBtn) sendBtn.disabled = false;
        return true;
      }
    }

    redraftGrammar() {
      const inp = document.getElementById('ooMessageInput');
      if (!inp) return;
      let txt = inp.value.trim() || 'pls pay ur emi fast otherwise charges will increase';
      PROHIBITED_TERMS.forEach(term => { txt = txt.replace(new RegExp(term, 'gi'), 'kindly cooperate'); });
      txt = txt.replace(/\bpls\b/gi, 'please').replace(/\bur\b/gi, 'your').replace(/\bu\b/gi, 'you').replace(/\bfast\b/gi, 'at the earliest');

      const conv = this.getActiveConv();
      const custName = conv ? conv.customerName : 'Customer';
      const loanRef = conv?.crm?.loanId ? ` regarding Loan ${conv.crm.loanId}` : '';
      const polished = `Dear ${custName}, ${txt.charAt(0).toUpperCase() + txt.slice(1).replace(/[.!?]*$/, '')}${loanRef}. Please let us know if you need any assistance from Chinmay Finlease.`;
      inp.value = polished;
      this.checkOutgoingCompliance(polished);
      if (typeof showToast === 'function') showToast('Draft redrafted into polite RBI-compliant wording (BR-14).');
    }

    sendMessage() {
      const conv = this.getActiveConv();
      const inp = document.getElementById('ooMessageInput');
      if (!conv || !inp) return;
      const text = inp.value.trim();
      if (!text) return;

      if (!this.checkOutgoingCompliance(text)) {
        this.addAudit(this.getRoleProfile().name, 'Blocked Outgoing Message (BR-14)', conv.customerName, 'Prohibited phrasing blocked');
        if (typeof showToast === 'function') showToast('Message blocked due to prohibited language (BR-14).', 'error');
        return;
      }

      const role = this.getRoleProfile();
      const nowStr = new Date().toLocaleString('en-GB');
      conv.messages.push({ id: 'm-' + Date.now(), dir: 'out', sender: role.name, text, time: nowStr, status: 'read' });
      conv.lastMsgTime = nowStr;
      conv.inactivityHours = 0;

      this.processMessageKeywordsAndQueries(conv, text, role.name);
      this.addAudit(role.name, 'WhatsApp Message Sent', `${conv.customerName} (${conv.waBusinessNumber})`, text.slice(0, 75));
      inp.value = '';
      this.checkOutgoingCompliance('');
      this.renderDetailView();
    }

    trigger20thHourCheck() {
      const conv = this.getActiveConv();
      if (!conv) return;
      if (conv.hour20Sent) {
        if (typeof showToast === 'function') showToast('20th-hour automated message already sent. Duplicate prevented (BR-15).');
        return;
      }
      const nowStr = new Date().toLocaleString('en-GB');
      const tpl = this.templates.find(t => t.id === 'TPL-104');
      const msgText = (tpl?.body || 'Checking in on your open request.')
        .replace('{{CustomerName}}', conv.customerName)
        .replace('{{LoanID}}', conv.crm?.loanId || conv.crm?.leadId || 'Account')
        .replace('{{PaymentLink}}', 'https://rzp.io/l/cfl-auto');

      conv.hour20Sent = true;
      conv.messages.push({ id: 'm-' + Date.now(), dir: 'auto', sender: '20th-Hour Automated Workflow (BR-15)', text: msgText, time: nowStr });
      conv.lastMsgTime = nowStr;
      this.addAudit('System (BR-15)', '20th-Hour Auto-Response Sent', conv.customerName, 'Approved template sent; duplicate lock active');
      this.renderDetailView();
      if (typeof showToast === 'function') showToast('20th-hour automated message sent and logged (BR-15).');
    }

    openPaymentLinkModal() {
      const conv = this.getActiveConv();
      if (!conv) return;
      document.getElementById('ooPayCustName').textContent = conv.customerName;
      document.getElementById('ooPayLoanId').textContent = conv.crm?.loanId || conv.crm?.leadId || 'N/A';
      document.getElementById('ooPayAmount').value = conv.crm?.overdueAmount || conv.crm?.emiAmount || 5000;
      document.getElementById('ooModalPaymentLink').style.display = 'flex';
    }

    sendPaymentLink() {
      const conv = this.getActiveConv();
      if (!conv) return;
      const amount = Number(document.getElementById('ooPayAmount').value || 0);
      const purpose = document.getElementById('ooPayPurpose').value;
      const gateway = document.getElementById('ooPayGateway').value;
      const note = document.getElementById('ooPayNote').value.trim();
      if (amount <= 0) return;

      const role = this.getRoleProfile();
      const payId = `PAY-${Math.floor(7710 + Math.random() * 2000)}`;
      const loanId = conv.crm?.loanId || conv.crm?.leadId || 'ACCT';
      const url = `https://${gateway.toLowerCase()}.pay/cfl/${loanId.toLowerCase()}-${payId.toLowerCase()}`;
      const nowStr = new Date().toLocaleString('en-GB');
      const linkRec = { id: payId, convId: conv.id, customerName: conv.customerName, loanId, amount, purpose, gateway, url, status: 'Pending', sentBy: role.name, time: nowStr };

      this.paymentLinks.unshift(linkRec);
      conv.messages.push({ id: 'm-' + Date.now(), dir: 'out', sender: role.name, text: note || `Payment link for ${purpose} (₹${amount})`, time: nowStr, status: 'read', paymentLink: linkRec });
      conv.lastMsgTime = nowStr;
      this.addAudit(role.name, 'Payment Link Sent (BR-09)', `${conv.customerName} (${loanId})`, `₹${amount} via ${gateway} (${payId})`);
      this.closeModal('ooModalPaymentLink');
      this.renderDetailView();
      if (typeof showToast === 'function') showToast(`Payment link ${payId} sent via WhatsApp!`);
    }

    simulateGatewayPaymentPaid(payId) {
      const link = this.paymentLinks.find(l => l.id === payId);
      const conv = this.conversations.find(c => c.messages.some(m => m.paymentLink?.id === payId));
      if (link) link.status = 'Paid';
      if (conv) {
        conv.messages.forEach(m => { if (m.paymentLink && m.paymentLink.id === payId) m.paymentLink.status = 'Paid'; });
        if (conv.crm && typeof conv.crm.overdueAmount === 'number') {
          conv.crm.overdueAmount = Math.max(0, conv.crm.overdueAmount - (link?.amount || 0));
          conv.crm.lastPaymentDate = new Date().toLocaleDateString('en-GB');
        }
        const nowStr = new Date().toLocaleString('en-GB');
        conv.messages.push({
          id: 'm-' + Date.now(), dir: 'auto', sender: 'Payment Gateway Webhook (BR-09)',
          text: `Payment Confirmed: ₹${Number(link?.amount || 0).toLocaleString('en-IN')} via ${link?.gateway || 'Gateway'} (${payId}). Eligible for 1-hour inactivity auto-closure (BR-16).`,
          time: nowStr
        });
        this.addAudit('Payment Gateway', 'Payment Confirmed (BR-09)', `${conv.customerName} (${payId})`, `₹${link?.amount} Paid`);
      }
      this.renderDetailView();
      if (typeof showToast === 'function') showToast(`Payment ${payId} confirmed! Click "1hr Auto-Close" to execute BR-16.`);
    }

    runAutoClosureSweep() {
      const conv = this.getActiveConv();
      if (!conv) return;
      const hasPaidLink = conv.messages.some(m => m.paymentLink && m.paymentLink.status === 'Paid') || (conv.crm?.overdueAmount === 0);
      const nowStr = new Date().toLocaleString('en-GB');

      if (!hasPaidLink) {
        if (typeof showToast === 'function') showToast('No confirmed payment or zero-overdue condition met for BR-16 auto-closure.', 'info');
        return;
      }

      let closedAny = 0;
      conv.queries.forEach(q => {
        if (!q.status.includes('Closed') && ['Part Payment', 'Closure', 'Extension', 'Queries'].includes(q.category)) {
          q.status = 'Auto-Closed';
          q.closureReason = `Payment satisfied + 1hr inactivity completed (${nowStr})`;
          closedAny++;
          this.addAudit('BR-16 Auto-Closure Engine', 'Query Auto-Closed', `${q.id} (${conv.customerName})`, q.closureReason);
        }
      });

      if (closedAny > 0) {
        conv.messages.push({
          id: 'm-' + Date.now(), dir: 'auto', sender: 'BR-16 Auto-Closure Engine',
          text: `Completed 1-hour inactivity after payment confirmation: ${closedAny} eligible query/queries auto-closed. Chat history preserved.`,
          time: nowStr
        });
        this.regenerateSummary(true);
        this.renderDetailView();
        if (typeof showToast === 'function') showToast(`${closedAny} query/queries auto-closed (BR-16)!`);
      }
    }

    closeQueryManual(qId) {
      const conv = this.getActiveConv();
      if (!conv) return;
      const q = conv.queries.find(x => x.id === qId);
      if (!q) return;
      const role = this.getRoleProfile();
      const nowStr = new Date().toLocaleString('en-GB');
      q.status = 'Closed';
      q.closureReason = `Manually closed by ${role.name} at ${nowStr}`;
      this.addAudit(role.name, 'Query Closed Manually (BR-16)', `${q.id} (${conv.customerName})`, q.closureReason);
      this.renderDetailView();
      if (typeof showToast === 'function') showToast(`Query ${q.id} closed (history preserved).`);
    }

    reopenQuery(qId) {
      const conv = this.getActiveConv();
      if (!conv) return;
      const q = conv.queries.find(x => x.id === qId);
      if (!q) return;
      q.status = 'Reopened';
      q.closureReason = '';
      this.addAudit(this.getRoleProfile().name, 'Query Reopened (BR-16)', `${q.id} (${conv.customerName})`, 'Reopened for follow-up');
      this.renderDetailView();
    }

    openTemplatePicker() {
      const conv = this.getActiveConv();
      const listEl = document.getElementById('ooTemplatePickerList');
      if (!conv || !listEl) return;
      const eligible = this.templates.filter(t => t.waStatus === 'Approved' && t.active && (t.dept === 'Both' || t.dept === conv.department || conv.department === 'Unregistered'));

      listEl.innerHTML = eligible.map(t => {
        const preview = t.body
          .replace('{{CustomerName}}', conv.customerName)
          .replace('{{LoanID}}', conv.crm?.loanId || conv.crm?.leadId || 'Account')
          .replace('{{OverdueAmount}}', Number(conv.crm?.overdueAmount || conv.crm?.appliedAmount || 5000).toLocaleString('en-IN'))
          .replace('{{PaymentLink}}', 'https://rzp.io/l/cfl-instant')
          .replace('{{AgentName}}', conv.assignedTo);
        return `
          <div style="border:1px solid #E2E8F0; border-radius:8px; padding:11px 13px; margin-bottom:9px; background:#F8FAFC;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
              <div><strong style="font-size:12.5px;">${this.esc(t.name)}</strong> <span class="oo-tag oo-tag-closure">${this.esc(t.category)}</span></div>
              <button type="button" class="btn btn-primary btn-sm" style="background:#0F5C56; border-color:#0F5C56;" onclick="outboundOmniApp.insertTemplate('${t.id}')">Use Template</button>
            </div>
            <div style="font-size:12px; color:#334155;">${this.esc(preview)}</div>
          </div>
        `;
      }).join('');
      document.getElementById('ooModalTemplatePicker').style.display = 'flex';
    }

    insertTemplate(tplId) {
      const conv = this.getActiveConv();
      const t = this.templates.find(x => x.id === tplId);
      if (!conv || !t) return;
      const filled = t.body
        .replace('{{CustomerName}}', conv.customerName)
        .replace('{{LoanID}}', conv.crm?.loanId || conv.crm?.leadId || 'Account')
        .replace('{{OverdueAmount}}', Number(conv.crm?.overdueAmount || conv.crm?.appliedAmount || 5000).toLocaleString('en-IN'))
        .replace('{{PaymentLink}}', 'https://rzp.io/l/cfl-instant')
        .replace('{{AgentName}}', conv.assignedTo);
      const inp = document.getElementById('ooMessageInput');
      if (inp) { inp.value = filled; this.checkOutgoingCompliance(filled); }
      this.closeModal('ooModalTemplatePicker');
    }

    openEscalateModal(qId) {
      const conv = this.getActiveConv();
      if (!conv) return;
      const q = conv.queries.find(x => x.id === qId) || conv.queries[0];
      document.getElementById('ooEscQueryId').value = q ? q.id : '';
      document.getElementById('ooEscSummaryInfo').innerHTML = `Escalating <b>${this.esc(q ? q.id : conv.id)}</b> for <b>${this.esc(conv.customerName)}</b>`;
      document.getElementById('ooModalEscalate').style.display = 'flex';
    }

    submitEscalation() {
      const conv = this.getActiveConv();
      if (!conv) return;
      const qId = document.getElementById('ooEscQueryId').value;
      const targetOwner = document.getElementById('ooEscTargetOwner').value;
      const reason = document.getElementById('ooEscReason').value.trim() || 'Team Leader / Manager assistance requested';
      const q = conv.queries.find(x => x.id === qId) || conv.queries[0];
      const nowStr = new Date().toLocaleString('en-GB');
      const role = this.getRoleProfile();
      const prevOwner = q ? q.owner : conv.assignedTo;

      if (q) { q.owner = targetOwner; q.status = 'Escalated'; q.escalated = true; }
      conv.assignedTo = targetOwner.split(' (')[0];

      this.escalations.unshift({
        id: `ESC-${Math.floor(420 + Math.random() * 500)}`, queryId: q ? q.id : '-', convId: conv.id,
        customerName: conv.customerName, loanId: conv.crm?.loanId || conv.crm?.leadId || '-',
        category: q ? q.category : 'Queries', prevOwner, currentOwner: targetOwner,
        status: 'Pending Approval', reason, time: nowStr
      });

      this.addAudit(role.name, 'Query Escalated & Reassigned (BR-11)', `${q ? q.id : conv.id} (${conv.customerName})`, `${prevOwner} -> ${targetOwner}: ${reason}`);
      this.closeModal('ooModalEscalate');
      this.renderCurrentView();
      if (typeof showToast === 'function') showToast(`Escalated to ${targetOwner} & logged!`);
    }

    openTagEditor() {
      const conv = this.getActiveConv();
      if (!conv) return;
      document.getElementById('ooTagCheckboxes').innerHTML = KEYWORD_RULES.map(r => `
        <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border:1px solid #E2E8F0; border-radius:6px; cursor:pointer; font-size:12px;">
          <input type="checkbox" value="${this.esc(r.category)}" ${conv.tags.includes(r.category) ? 'checked' : ''}>
          <span class="oo-tag ${r.tagClass}">${this.esc(r.category)}</span>
        </label>
      `).join('');
      document.getElementById('ooModalTagEditor').style.display = 'flex';
    }

    saveCorrectedTags() {
      const conv = this.getActiveConv();
      if (!conv) return;
      const role = this.getRoleProfile();
      const prev = [...conv.tags];
      const selected = Array.from(document.querySelectorAll('#ooTagCheckboxes input:checked')).map(el => el.value);
      conv.tags = selected.length > 0 ? selected : ['Queries'];
      this.addAudit(role.name, 'Tags Corrected (BR-04)', conv.customerName, `[${prev.join(', ')}] -> [${conv.tags.join(', ')}]`);
      this.closeModal('ooModalTagEditor');
      this.renderCurrentView();
      if (typeof showToast === 'function') showToast('Keyword tags updated & logged.');
    }

    regenerateSummary(silent) {
      const conv = this.getActiveConv();
      if (!conv) return;
      const inMsgs = conv.messages.filter(m => m.dir === 'in').map(m => m.text);
      const lastIn = inMsgs[inMsgs.length - 1] || 'Ongoing conversation';
      const openQs = conv.queries.filter(q => !q.status.includes('Closed')).map(q => `${q.id} (${q.category})`);
      conv.summary = {
        points: `Latest CX input (${conv.department}): "${lastIn.slice(0, 95)}${lastIn.length > 95 ? '...' : ''}"`,
        requests: `Categories: ${conv.tags.join(', ') || 'General'}`,
        pendingActions: openQs.length > 0 ? `Action required on ${openQs.join(', ')}` : 'All queries resolved / auto-closed.'
      };
      if (!silent) { this.renderDetailView(); if (typeof showToast === 'function') showToast('Summary regenerated (BR-13).'); }
    }

    openSimulateModal() { document.getElementById('ooModalSimulateWa').style.display = 'flex'; }

    onSimScenarioChange() {
      const mob = document.getElementById('ooSimCustomerMobile').value;
      const msgBox = document.getElementById('ooSimMessageText');
      const dest = document.getElementById('ooSimDestNumber');
      if (mob === '+91 99110 88990') {
        msgBox.value = 'Hello, I am messaging from my alternate phone. Need my loan EMI details.';
        dest.value = '+91 79 4800 1122';
      } else if (mob === '+91 98250 11002') {
        msgBox.value = 'I still have not received my closure NOC PDF, please check.';
        dest.value = '+91 79 4800 1122';
      } else if (mob === '+91 98250 22001') {
        msgBox.value = 'Please share statement and clarification for my top-up offer.';
        dest.value = '+91 79 4800 2211';
      }
    }

    runIncomingSimulation() {
      const mob = document.getElementById('ooSimCustomerMobile').value;
      const destWa = document.getElementById('ooSimDestNumber').value;
      const text = document.getElementById('ooSimMessageText').value.trim();
      if (!text) return;

      const nowStr = new Date().toLocaleString('en-GB');
      let conv = this.conversations.find(c => c.mobile === mob);

      if (!conv && mob === '+91 99110 88990') {
        conv = {
          id: 'CONV-' + Math.floor(600 + Math.random() * 300),
          department: 'Unregistered', waBusinessNumber: destWa, customerId: 'UNREG-' + Math.floor(910 + Math.random() * 90),
          customerName: 'Unregistered (' + mob + ')', mobile: mob, registered: false,
          assignedTo: 'Auto-Bot (Identity Pending)', assignedRole: 'System', lastMsgTime: nowStr,
          inactivityHours: 0, hour20Sent: false, tags: ['Queries'], crm: null,
          summary: { points: 'Unregistered number contacted WhatsApp.', requests: 'Pending registered mobile confirmation.', pendingActions: 'Await 10-digit registered number.' },
          messages: [
            { id: 'm-' + Date.now(), dir: 'in', sender: mob, text, time: nowStr },
            { id: 'm-' + (Date.now() + 1), dir: 'auto', sender: 'BR-02 Identity Bot', text: 'Welcome to Chinmay Finlease! We could not find your profile with this number. Please reply with your 10-digit registered mobile number.', time: nowStr }
          ],
          queries: [{ id: 'QRY-' + Math.floor(2200 + Math.random() * 700), category: 'Queries', status: 'Pending Action', owner: 'Auto-Bot (Identity Pending)', createdAt: nowStr, escalated: false, reason: 'Unregistered verification prompt sent', closureReason: '' }]
        };
        this.conversations.unshift(conv);
        this.addAudit('BR-02 Identity Bot', 'Unregistered CX Auto-Prompted', mob, 'Requested 10-digit registered mobile');
      } else if (conv) {
        conv.messages.push({ id: 'm-' + Date.now(), dir: 'in', sender: conv.customerName, text, time: nowStr });
        conv.lastMsgTime = nowStr;
        conv.inactivityHours = 0;
        const matched = this.processMessageKeywordsAndQueries(conv, text, conv.customerName);
        this.addAudit('MSG91 Webhook (BR-02)', 'Incoming WA Routed', `${conv.customerName} -> ${conv.assignedTo}`, `Tags: [${matched.join(', ') || 'None'}]`);
      }

      this.closeModal('ooModalSimulateWa');
      if (conv) this.openDetail(conv.id);
      if (typeof showToast === 'function') showToast('Incoming WhatsApp processed, tagged & routed!');
    }

    syncMsg91Numbers() {
      if (this.msg91SyncedNew) {
        if (typeof showToast === 'function') showToast('MSG91 Collections numbers already up to date.');
        return;
      }
      const nowStr = new Date().toLocaleString('en-GB');
      this.waNumbers.push({ id: 'wa-col-3', department: 'Collections', number: '+91 79 4800 1144', label: 'Chinmay Collections West (Auto-Synced)', provider: 'MSG91', status: 'Connected', syncedAt: nowStr, isNewSync: true });
      this.msg91SyncedNew = true;
      this.addAudit('MSG91 Sync (BR-01)', 'Synced New Collections Number', '+91 79 4800 1144', 'Imported new Collections WhatsApp Business number from MSG91');
      this.renderTeamStatusView();
      if (typeof showToast === 'function') showToast('Synced newly added Collections WhatsApp number (+91 79 4800 1144) from MSG91!');
    }

    openNewTemplateModal() {
      if (!this.getRoleProfile().canManageTemplates) {
        if (typeof showToast === 'function') showToast('Only Managers and Team Leaders can add templates (BR-08/BR-17).', 'error');
        return;
      }
      document.getElementById('ooModalNewTemplate').style.display = 'flex';
    }

    saveNewTemplate() {
      const name = document.getElementById('ooNewTplName').value.trim();
      const dept = document.getElementById('ooNewTplDept').value;
      const category = document.getElementById('ooNewTplCat').value;
      const body = document.getElementById('ooNewTplBody').value.trim();
      if (!name || !body) return;

      const role = this.getRoleProfile();
      const tpl = { id: 'TPL-' + Math.floor(110 + Math.random() * 800), name, dept, category, waStatus: 'Pending WhatsApp Approval', active: false, updatedBy: `${role.name} (${role.label})`, body };
      this.templates.unshift(tpl);
      this.addAudit(role.name, 'Template Submitted (BR-08)', `${tpl.id} · ${name}`, `Dept: ${dept} | Submitted for WA Approval`);
      this.closeModal('ooModalNewTemplate');
      this.renderTemplatesAndCampaignsView();
    }

    approveTemplate(tplId) {
      const t = this.templates.find(x => x.id === tplId);
      if (!t) return;
      t.waStatus = 'Approved'; t.active = true;
      this.addAudit(this.getRoleProfile().name, 'Template Approved (BR-08)', `${t.id} · ${t.name}`, 'Active for department sending');
      this.renderTemplatesAndCampaignsView();
    }

    toggleTemplateActive(tplId) {
      const t = this.templates.find(x => x.id === tplId);
      if (!t) return;
      t.active = !t.active;
      this.addAudit(this.getRoleProfile().name, t.active ? 'Template Activated' : 'Obsolete Template Deactivated (BR-08)', `${t.id} · ${t.name}`, `Active=${t.active}`);
      this.renderTemplatesAndCampaignsView();
    }

    simulateCampaignReply(cmpId) {
      const cmp = this.campaigns.find(c => c.id === cmpId);
      if (!cmp) return;
      cmp.replied += 1;
      const conv = this.conversations.find(c => c.customerName === cmp.targetCustomer);
      if (conv) {
        const nowStr = new Date().toLocaleString('en-GB');
        conv.messages.push({ id: 'm-' + Date.now(), dir: 'in', sender: conv.customerName, text: `[Reply to Campaign ${cmp.id}] ${cmp.sampleReply}`, time: nowStr });
        conv.lastMsgTime = nowStr;
        this.processMessageKeywordsAndQueries(conv, cmp.sampleReply, conv.customerName);
        this.addAudit('BR-10 Bulk Reply Router', 'Bulk Reply Routed', `${cmp.id} -> ${conv.assignedTo}`, `Routed reply from ${conv.customerName} (${cmp.department})`);
        this.openDetail(conv.id);
      }
      if (typeof showToast === 'function') showToast(`Bulk reply routed directly to ${cmp.targetFollower} (${cmp.department})!`);
    }

    actionEscalation(escId, decision) {
      const e = this.escalations.find(x => x.id === escId);
      if (!e) return;
      e.status = decision;
      const conv = this.conversations.find(c => c.id === e.convId);
      const q = conv?.queries.find(x => x.id === e.queryId);
      if (q) q.status = decision === 'Approved' ? 'Approved - Pending Action' : 'Rejected';
      this.addAudit(this.getRoleProfile().name, `Escalation ${decision} (BR-11)`, `${e.id} · ${e.queryId}`, `${e.customerName}`);
      this.renderCurrentView();
    }

    exportReportCSV() {
      const headers = ['Conversation ID', 'Department', 'WA Business Number', 'Customer Name', 'Mobile', 'Loan/Lead ID', 'Assigned To', 'Keyword Tags', 'Query Count', 'Last Communication', 'Summary'];
      const rows = this.conversations.map(c => [c.id, c.department, c.waBusinessNumber, c.customerName, c.mobile, c.crm?.loanId || c.crm?.leadId || '-', c.assignedTo, c.tags.join('; '), c.queries.length, c.lastMsgTime, c.summary.points]);
      const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'outbound_whatsapp_sales_collections_report.csv';
      a.click();
      this.addAudit(this.getRoleProfile().name, 'Exported Report CSV (BR-18)', 'All Conversations', `${rows.length} rows`);
      if (typeof showToast === 'function') showToast('Outbound WhatsApp report exported to CSV!');
    }

    toggleFullscreen() {
      const el = document.getElementById('outbound-omni-view');
      if (!el) return;
      if (!document.fullscreenElement) el.requestFullscreen?.();
      else document.exitFullscreen?.();
    }

    addAudit(actor, action, target, details) {
      this.auditLogs.unshift({ time: new Date().toLocaleString('en-GB'), actor, action, target, details });
    }

    closeModal(id) {
      const m = document.getElementById(id);
      if (m) m.style.display = 'none';
    }

    esc(s) {
      if (s === null || s === undefined) return '';
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
  }

  window.outboundOmniApp = new OutboundOmniApp();
})();
