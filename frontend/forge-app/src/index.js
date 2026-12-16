import Resolver from '@forge/resolver';
import api from '@forge/api';

const resolver = new Resolver();

function toPlainText(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(toPlainText).join(' ');
  if (typeof value === 'object') {
    if (typeof value.text === 'string') return value.text;
    return toPlainText(value.content || value.children || []);
  }
  return String(value);
}

const categoryLabels = {
  database:'Database',identity:'Identity & Access',application:'Application Performance',
  network:'Network Connectivity',email:'Email & Messaging',infrastructure:'Infrastructure Capacity',
  security:'Security','root-cause':'Recurring Incidents & Root Cause',
  provisioning:'Employee Onboarding & IT Provisioning'
};

const agentInfo = {
  'AGENT-01':{slug:'database',name:'Database Remediation Auditor'},
  'AGENT-02':{slug:'identity',name:'Password & Identity Access Auditor'},
  'AGENT-03':{slug:'application',name:'Application Performance Auditor'},
  'AGENT-04':{slug:'network',name:'Network Connectivity Auditor'},
  'AGENT-05':{slug:'email',name:'Email & Messaging Auditor'},
  'AGENT-06':{slug:'infrastructure',name:'Infrastructure Capacity Auditor'},
  'AGENT-07':{slug:'security',name:'Security & Suspicious Login Auditor'},
  'AGENT-08':{slug:'root-cause',name:'Recurring Incident & Root Cause Auditor'},
  'AGENT-09':{slug:'provisioning',name:'Employee Onboarding & IT Provisioning Auditor'}
};

const sampleIncidents = {
  'DEMO-101':{summary:'Customer database response time elevated',priority:'High',category:'Database',data:{query_latency_ms:1850,latency_threshold_ms:500,connections_used:94,connections_max:100,deadlocks_1h:7}},
  'DEMO-102':{summary:'Repeated account lockouts for finance user',priority:'High',category:'Identity & Access',data:{failed_logins_15m:18,lockout:true,mfa_enrolled:false,privileged:true}},
  'DEMO-103':{summary:'Customer portal API latency and errors',priority:'High',category:'Application Performance',data:{p95_latency_ms:2400,latency_threshold_ms:800,error_rate_pct:8.4,error_threshold_pct:1,recent_deployment:true}},
  'DEMO-104':{summary:'Branch office DNS resolution failures',priority:'High',category:'Network Connectivity',data:{dns_resolution_success:false,packet_loss_pct:12.5,packet_loss_threshold_pct:1,gateway_reachable:true}},
  'DEMO-105':{summary:'Outbound email queue growing',priority:'Medium',category:'Email & Messaging',data:{queue_depth:4200,queue_threshold:500,delivery_failures_1h:86,smtp_reachable:true}},
  'DEMO-106':{summary:'Application host nearing resource limits',priority:'High',category:'Infrastructure Capacity',data:{cpu_pct:93,memory_pct:91,disk_free_pct:6,cpu_threshold_pct:80,memory_threshold_pct:85,disk_min_free_pct:15}},
  'DEMO-107':{summary:'Suspicious sign-in pattern detected',priority:'Critical',category:'Security',data:{unfamiliar_location:true,failed_logins_15m:32,mfa_enrolled:false,successful_login_after_failures:true}},
  'DEMO-108':{summary:'Recurring VPN disconnect incidents',priority:'Medium',category:'Recurring Incidents & Root Cause',data:{recurrence_count_7d:14,recurrence_threshold_7d:3,related_incident_keys:['DEMO-044','DEMO-061','DEMO-079'],change_correlation_found:false}},
  'DEMO-109':{summary:'New employee onboarding tasks incomplete',priority:'Medium',category:'Employee Onboarding & IT Provisioning',data:{identity_account_created:true,mfa_enrolled:false,email_license_assigned:true,device_assigned:false,required_groups_assigned:false,manager_approval_recorded:true}}
};

function inferCategory(issue) {
  const labels = (issue.fields?.labels || []).map((value) => String(value).toLowerCase()).join(' ');
  const text = [issue.fields?.summary, toPlainText(issue.fields?.description), labels].join(' ').toLowerCase();
  const rules = [
    ['database', ['database','sql','query','deadlock','postgres','mysql']],
    ['identity', ['password','login','lockout','identity','account','permission','access']],
    ['application', ['application','api','latency','crash','http 500','performance']],
    ['network', ['network','dns','vpn','packet loss','connectivity','routing']],
    ['email', ['email','mailbox','smtp','messaging','delivery']],
    ['infrastructure', ['cpu','memory','disk','storage','server','capacity']],
    ['security', ['suspicious','security','mfa','breach','unauthorized','sign-in']],
    ['root-cause', ['recurring','repeat','repeated','root cause','problem record']],
    ['provisioning', ['onboarding','provision','new employee','license','equipment']]
  ];
  for (const [slug, words] of rules) if (words.some((word) => text.includes(word))) return slug;
  return 'unclassified';
}

resolver.define('listJsmIssues', async ({ payload }) => {
  const projectKey = String(payload?.projectKey || '').trim().toUpperCase();
  const jql = projectKey ? 'project = "' + projectKey.replace(/"/g, '') + '" ORDER BY created DESC' : 'ORDER BY created DESC';
  const collected = [];
  let nextPageToken = null;
  let pageCount = 0;
  do {
    const tokenPart = nextPageToken ? '&nextPageToken=' + encodeURIComponent(nextPageToken) : '';
    const url = '/rest/api/3/search/jql?jql=' + encodeURIComponent(jql) +
      '&maxResults=100&fields=summary,description,status,priority,issuetype,created,reporter,assignee,labels,project' + tokenPart;
    const response = await api.asUser().requestJira(url);
    if (!response.ok) {
      const detail = await response.text();
      return { ok: false, message: 'Jira search failed (' + response.status + '): ' + detail.slice(0, 500), issues: [] };
    }
    const body = await response.json();
    collected.push(...(body.issues || []));
    nextPageToken = body.nextPageToken || null;
    pageCount += 1;
  } while (nextPageToken && pageCount < 10);

  const categoryLabels = { database: 'Database', identity: 'Identity & Access', application: 'Application Performance', network: 'Network Connectivity', email: 'Email & Messaging', infrastructure: 'Infrastructure Capacity', security: 'Security', 'root-cause': 'Recurring Incidents & Root Cause', provisioning: 'Employee Onboarding & IT Provisioning' };
  const issues = collected.map((issue) => {
    const categorySlug = inferCategory(issue);
    return {
      issue_key: issue.key,
      summary: issue.fields?.summary || '(No summary)',
      description: toPlainText(issue.fields?.description),
      status: issue.fields?.status?.name || 'Unknown',
      priority: issue.fields?.priority?.name || 'Unprioritized',
      issue_type: issue.fields?.issuetype?.name || 'Issue',
      project_key: issue.fields?.project?.key || projectKey || '',
      created: issue.fields?.created || null,
      reporter: issue.fields?.reporter?.displayName || 'Unknown',
      category_slug: categorySlug,
      category: categoryLabels[categorySlug] || 'Unclassified',
      source: 'jira'
    };
  });
  return { ok: true, count: issues.length, issues, projectKey: projectKey || null, truncated: Boolean(nextPageToken), pages_loaded: pageCount };
});

resolver.define('runSampleInvestigation', async ({ payload }) => {
  const issueKey = String(payload?.issueKey || '');
  const agentId = String(payload?.agentId || '');
  const agent = agentInfo[agentId];
  if (!agent) return { ok:false, message:'Select one of the nine registered agents.' };
  const now = new Date().toISOString();
  let issue, sourceType, telemetry = {}, limitations = [];
  if (sampleIncidents[issueKey]) {
    issue = sampleIncidents[issueKey];
    telemetry = issue.data;
    sourceType = 'synthetic_sample';
    limitations.push('Synthetic demonstration telemetry only; no production system was queried.');
  } else {
    const response = await api.asUser().requestJira('/rest/api/3/issue/' + encodeURIComponent(issueKey) + '?fields=summary,description,status,priority,project');
    if (!response.ok) return { ok:false, message:'Could not retrieve selected JSM issue (' + response.status + ').' };
    const jiraIssue = await response.json();
    issue = {summary:jiraIssue.fields?.summary || issueKey,description:toPlainText(jiraIssue.fields?.description),priority:jiraIssue.fields?.priority?.name || 'Unprioritized',category:categoryLabels[agent.slug] || 'Unclassified',status:jiraIssue.fields?.status?.name || 'Unknown'};
    sourceType = 'jira_service_management';
    limitations.push('JSM ticket content was retrieved, but domain telemetry connectors are not configured. Findings are intake observations only.');
  }

  const findings = [], actions = [];
  const add = (title,severity,description,rootCause,impact,operation,risk='high') => {
    const findingId = 'F-' + String(findings.length+1).padStart(3,'0');
    findings.push({finding_id:findingId,title,severity,confidence:0.9,description,evidence_refs:['JSM:'+issueKey,'baseline.telemetry'],root_cause:rootCause,impact});
    actions.push({action_id:'ACT-'+String(actions.length+1).padStart(3,'0'),finding_ids:[findingId],operation,target:{issue_key:issueKey,agent_id:agentId},before:telemetry,after:{proposal:'Evidence-backed recommendation for human review; not executed.'},risk,preconditions:['Re-read current target state','Validate source evidence and scope','Confirm authorized human approval'],reversible:false,rollback_plan:'Define a target-specific rollback before any production execution.',verification_plan:['Capture actual post-state','Check expected service outcome','Run independent verification']});
  };

  if (sourceType === 'jira_service_management') {
    findings.push({finding_id:'F-001',title:'Incident intake captured; specialist evidence required',severity:'info',confidence:null,description:issue.description || issue.summary,evidence_refs:['JSM:'+issueKey,'issue.summary','issue.description'],root_cause:null,impact:'Impact and root cause cannot be confirmed from ticket text alone.'});
  } else if (agentId === 'AGENT-01') {
    if (telemetry.query_latency_ms > telemetry.latency_threshold_ms) add('Database query latency exceeds threshold','high','Observed '+telemetry.query_latency_ms+' ms; threshold '+telemetry.latency_threshold_ms+' ms.','Query plan, contention or resource saturation requires validation.','Database-backed user operations may be delayed.','investigate_query_plan','high');
    if (telemetry.connections_used/telemetry.connections_max >= .85) add('Database connection pool near capacity','high','Connection utilization is '+telemetry.connections_used+'/'+telemetry.connections_max+'.','Connection demand is approaching configured capacity.','New database requests may queue or fail.','review_connection_pool','high');
    if (telemetry.deadlocks_1h > 0) add('Database deadlocks observed','medium',telemetry.deadlocks_1h+' deadlocks observed in one hour.','Concurrent transaction contention is possible.','Transactions may retry or fail.','analyze_transaction_contention','moderate');
  } else if (agentId === 'AGENT-02') {
    if (telemetry.lockout || telemetry.failed_logins_15m >= 5) add('Authentication failure / lockout pattern','high',telemetry.failed_logins_15m+' failed logins in 15 minutes; lockout='+telemetry.lockout+'.','Stale credential, user error or password guessing requires identity verification.','Access disruption and privileged-account risk.','verify_identity_and_authentication','high');
    if (!telemetry.mfa_enrolled) add('MFA enrollment missing','high','MFA is not enrolled for the affected identity.','Identity protection control is incomplete.','Increased account takeover exposure.','initiate_approved_mfa_enrollment','high');
  } else if (agentId === 'AGENT-03') {
    if (telemetry.p95_latency_ms > telemetry.latency_threshold_ms) add('Application p95 latency above threshold','high','p95 latency is '+telemetry.p95_latency_ms+' ms.','Regression, downstream dependency or resource bottleneck is possible.','Poor user experience and request timeouts.','analyze_application_traces','high');
    if (telemetry.error_rate_pct > telemetry.error_threshold_pct) add('Application error rate elevated','high','Error rate is '+telemetry.error_rate_pct+'%.','Release regression or failing dependency requires correlation.','Failed user transactions.','correlate_errors_with_release','high');
  } else if (agentId === 'AGENT-04') {
    if (telemetry.dns_resolution_success === false) add('DNS resolution check failed','high','Supplied DNS resolution test failed.','Resolver, zone, forwarding or client configuration may be faulty.','Users may not reach internal services by hostname.','diagnose_dns_path','high');
    if (telemetry.packet_loss_pct > telemetry.packet_loss_threshold_pct) add('Network packet loss above threshold','high','Packet loss is '+telemetry.packet_loss_pct+'%.','Congestion, link impairment or device issue is possible.','Intermittent connectivity and timeouts.','trace_network_path','high');
  } else if (agentId === 'AGENT-05') {
    if (telemetry.queue_depth > telemetry.queue_threshold) add('Outbound mail queue exceeds threshold','high','Queue depth is '+telemetry.queue_depth+' messages.','Downstream delivery issue or throughput constraint is possible.','Delayed business communications.','inspect_mail_queue','moderate');
    if (telemetry.delivery_failures_1h > 10) add('Elevated email delivery failures','medium',telemetry.delivery_failures_1h+' delivery failures in one hour.','SMTP rejection or recipient policy issue may be present.','Outbound messages may fail delivery.','classify_smtp_failures','moderate');
  } else if (agentId === 'AGENT-06') {
    if (telemetry.cpu_pct > telemetry.cpu_threshold_pct) add('CPU utilization above threshold','high','CPU utilization is '+telemetry.cpu_pct+'%.','Resource demand is approaching capacity.','Service degradation or resource exhaustion.','analyze_cpu_capacity','high');
    if (telemetry.memory_pct > telemetry.memory_threshold_pct) add('Memory utilization above threshold','high','Memory utilization is '+telemetry.memory_pct+'%.','Memory headroom is insufficient.','Risk of swapping or process failure.','analyze_memory_capacity','high');
    if (telemetry.disk_free_pct < telemetry.disk_min_free_pct) add('Disk free space below minimum','critical','Only '+telemetry.disk_free_pct+'% disk space is free.','Storage consumption is close to capacity.','Writes may fail and services may become unavailable.','identify_safe_storage_reclamation','critical');
  } else if (agentId === 'AGENT-07') {
    if (telemetry.unfamiliar_location || telemetry.failed_logins_15m >= 10) add('Suspicious sign-in indicators require triage','critical','Unfamiliar location='+telemetry.unfamiliar_location+'; failed logins='+telemetry.failed_logins_15m+'.','Potential account compromise; analyst validation is required.','Unauthorized access may occur if event is genuine.','security_triage_and_containment_recommendation','critical');
    if (!telemetry.mfa_enrolled) add('MFA control gap on affected identity','high','MFA enrollment is absent in the supplied event context.','Identity protection control may be incomplete.','Higher risk if credentials are compromised.','review_mfa_control','high');
  } else if (agentId === 'AGENT-08') {
    if (telemetry.recurrence_count_7d > telemetry.recurrence_threshold_7d) add('Recurring incident threshold exceeded','high',telemetry.recurrence_count_7d+' related incidents in seven days.','Common unresolved service problem may be generating repeated incidents.','Repeated disruption and avoidable support effort.','correlate_incidents_and_changes','moderate');
    if (telemetry.change_correlation_found === false) findings.push({finding_id:'F-'+String(findings.length+1).padStart(3,'0'),title:'Change correlation not established',severity:'medium',confidence:0.75,description:'No confirmed change correlation in supplied evidence.',evidence_refs:['baseline.telemetry.change_correlation_found'],root_cause:'Change history correlation remains open.',impact:'Root cause remains provisional.'});
  } else if (agentId === 'AGENT-09') {
    const missing = ['identity_account_created','mfa_enrolled','email_license_assigned','device_assigned','required_groups_assigned','manager_approval_recorded'].filter((key)=>!telemetry[key]);
    if (missing.length) add('Employee onboarding checklist incomplete','high','Incomplete controls: '+missing.join(', ')+'.','Required onboarding tasks are not all completed or evidenced.','Employee may be unable to work on start date or may receive incorrect access.','complete_approved_onboarding_tasks','high');
  }
  if (!findings.length) findings.push({finding_id:'F-000',title:'No configured threshold breach found',severity:'info',confidence:0.8,description:'The sample checks did not trigger a finding.',evidence_refs:['baseline.telemetry'],root_cause:null,impact:'No remediation proposed.'});
  const runId = 'RUN-'+Date.now();
  return {ok:true,result:{
    contract_version:'1.0.0',
    run:{run_id:runId,status:actions.length?'awaiting_approval':'findings_ready',started_at:now,completed_at:now,mode:sourceType==='synthetic_sample'?'sample':'simulated',correlation_id:issueKey,operator_note:String(payload?.operatorNote||'')},
    agent:{agent_id:agentId,name:agent.name,version:'0.1.0'},
    source:{source_type:sourceType,display_name:issueKey,scope:{issue_key:issueKey},mode:sourceType==='synthetic_sample'?'sample':'live'},
    baseline:{captured_at:now,snapshot_ref:issueKey,integrity_hash:null,schema:Object.keys(telemetry),summary:{summary:issue.summary,description:issue.description||'',priority:issue.priority,status:issue.status||'Open',category:issue.category,telemetry}},
    findings,proposed_actions:actions,
    approval:{required:actions.length>0,status:actions.length?'pending':'not_required',approver_id:null,decided_at:null,proposal_hash:null,expires_at:null,rationale:null},
    execution:{status:'not_started',actions:[],started_at:null,completed_at:null},post_state:null,differences:[],
    verification:{status:'not_run',checks:[],verified_at:null,verifier:null},
    audit_events:[{event_id:'EVT-001',event_type:'investigation_completed',occurred_at:now,actor_id:'forge-sample-agent-engine',details:{issue_key:issueKey,agent_id:agentId,source_type:sourceType}}],
    limitations
  }};
});

export const handler = resolver.getDefinitions();
