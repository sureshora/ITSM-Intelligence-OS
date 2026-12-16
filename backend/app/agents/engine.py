"""Deterministic sample-mode investigation engine for all nine agent domains.

This is a safe, explainable baseline. It does not call an LLM or mutate source systems.
A model provider can later implement the same AgentResult contract without changing the UI.
"""
from copy import deepcopy
from datetime import datetime, timezone
from hashlib import sha256
import json
from app.registry import AGENTS

def _finding(fid, title, severity, description, evidence, root_cause, impact):
    return {"finding_id":fid,"title":title,"severity":severity,"confidence":0.96,
            "description":description,"evidence_refs":evidence,"root_cause":root_cause,"impact":impact}

def _action(aid, finding_ids, operation, target, before, after, risk, preconditions, rollback, verify):
    item = {"action_id":aid,"finding_ids":finding_ids,"operation":operation,"target":target,
            "before":before,"after":after,"risk":risk,"preconditions":preconditions,
            "reversible":bool(rollback),"rollback_plan":rollback,"verification_plan":verify}
    canonical = json.dumps(item, sort_keys=True, separators=(",",":"))
    item["proposal_hash"] = sha256(canonical.encode()).hexdigest()
    return item

def _evaluate(agent_id, data):
    findings, actions = [], []
    def add(title, severity, description, evidence, cause, impact, operation, target, before, after, risk="moderate", rollback="Restore the captured baseline value after confirming target identity.", verify=None):
        fid = "F-" + str(len(findings)+1).zfill(3)
        findings.append(_finding(fid,title,severity,description,evidence,cause,impact))
        actions.append(_action("A-"+str(len(actions)+1).zfill(3),[fid],operation,target,before,after,risk,
            ["Re-read target state immediately before execution.","Confirm the approved proposal hash and scope."],
            rollback,verify or ["Read the target again.","Confirm the expected postcondition.","Record evidence and timestamp."]))
    if agent_id == "AGENT-01":
        if data.get("query_latency_ms",0) > data.get("latency_threshold_ms",500):
            add("Database query latency exceeds threshold","high",f"Observed {data.get('query_latency_ms')} ms against {data.get('latency_threshold_ms')} ms threshold.",["original_data.query_latency_ms","original_data.latency_threshold_ms"],"Potential inefficient query plan, contention or resource saturation.","User-facing database operations may be delayed.","investigate_query_plan",{"service":"database","metric":"query_latency_ms"},data.get("query_latency_ms"),"Review execution plan and recommend an indexed/query-plan change","high",None)
        if data.get("connections_used",0) / max(data.get("connections_max",1),1) >= .85:
            add("Database connection pool near capacity","high","Connection utilization is at least 85%.",["original_data.connections_used","original_data.connections_max"],"Connection demand is approaching configured capacity.","New database requests may queue or fail.","review_connection_pool",{"service":"database","metric":"connection_pool"},data.get("connections_used"),"Capacity review and pool configuration recommendation","high",None)
        if data.get("deadlocks_1h",0) > 0:
            findings.append(_finding("F-DB-LOCK","Deadlocks observed","medium",f"{data['deadlocks_1h']} deadlocks observed in the last hour.",["original_data.deadlocks_1h"],"Concurrent transaction contention is possible.","Transactions may retry or fail."))
    elif agent_id == "AGENT-02":
        if data.get("lockout") or data.get("failed_logins_15m",0) >= 5:
            add("Authentication failure / lockout pattern","high","Repeated failed logins or an account lockout require identity verification.",["original_data.failed_logins_15m","original_data.lockout"],"Possible forgotten credential, stale client or malicious password guessing.","User access may be interrupted; privileged account risk must be reviewed.","verify_identity_and_authentication",{"service":"identity","account_scope":"ticket-linked-account"},data.get("lockout"),"Require identity verification; then authorized service-desk unlock if appropriate","high",None)
        if not data.get("mfa_enrolled",True):
            add("MFA enrollment missing","high","MFA is not enrolled for the affected account.",["original_data.mfa_enrolled"],"Account protection control is incomplete.","Increased account takeover exposure.","enroll_mfa_after_identity_proof",{"service":"identity","account_scope":"ticket-linked-account"},False,"Initiate approved MFA enrollment workflow","high",None)
    elif agent_id == "AGENT-03":
        if data.get("p95_latency_ms",0) > data.get("latency_threshold_ms",800):
            add("Application p95 latency above SLO","high",f"p95 latency is {data.get('p95_latency_ms')} ms.",["original_data.p95_latency_ms","original_data.latency_threshold_ms"],"Potential regression, downstream dependency or resource bottleneck.","Poor user experience and request timeouts.","analyze_application_traces",{"service":"application","metric":"p95_latency_ms"},data.get("p95_latency_ms"),"Trace analysis and targeted remediation recommendation","moderate",None)
        if data.get("error_rate_pct",0) > data.get("error_threshold_pct",1):
            add("Application error rate elevated","high",f"Error rate is {data.get('error_rate_pct')}%.",["original_data.error_rate_pct","original_data.error_threshold_pct"],"Potential release regression or failing dependency.","Failed user transactions.","correlate_errors_with_release",{"service":"application","metric":"error_rate_pct"},data.get("error_rate_pct"),"Validate rollback or forward-fix options with service owner","high",None)
    elif agent_id == "AGENT-04":
        if not data.get("dns_resolution_success",True):
            add("DNS resolution check failed","high","The supplied DNS resolution check failed.",["original_data.dns_resolution_success"],"DNS resolver, zone, forwarding or client configuration issue.","Users may not reach internal services by hostname.","diagnose_dns_path",{"service":"network","check":"dns"},False,"DNS path diagnosis and proposed configuration correction","high",None)
        if data.get("packet_loss_pct",0) > data.get("packet_loss_threshold_pct",1):
            add("Network packet loss above threshold","high",f"Packet loss is {data.get('packet_loss_pct')}%.",["original_data.packet_loss_pct","original_data.packet_loss_threshold_pct"],"Potential congestion, link impairment or device issue.","Intermittent connectivity and application timeouts.","trace_network_path",{"service":"network","metric":"packet_loss_pct"},data.get("packet_loss_pct"),"Isolate affected network segment and recommend controlled fix","high",None)
    elif agent_id == "AGENT-05":
        if data.get("queue_depth",0) > data.get("queue_threshold",500):
            add("Outbound mail queue exceeds threshold","high",f"Queue depth is {data.get('queue_depth')} messages.",["original_data.queue_depth","original_data.queue_threshold"],"Potential downstream delivery issue or throughput constraint.","Delayed or undelivered business communications.","inspect_mail_queue",{"service":"messaging","metric":"queue_depth"},data.get("queue_depth"),"Inspect deferred reasons and recommend safe queue recovery","moderate",None)
        if data.get("delivery_failures_1h",0) > 10:
            add("Elevated email delivery failures","medium",f"{data.get('delivery_failures_1h')} delivery failures in one hour.",["original_data.delivery_failures_1h"],"SMTP rejection, recipient policy or destination issue may be present.","Outbound messages may fail delivery.","classify_smtp_failures",{"service":"messaging","metric":"delivery_failures_1h"},data.get("delivery_failures_1h"),"Classify SMTP response codes and propose remediation","moderate",None)
    elif agent_id == "AGENT-06":
        for key,label,threshold in [("cpu_pct","CPU", "cpu_threshold_pct"),("memory_pct","Memory","memory_threshold_pct")]:
            if data.get(key,0) > data.get(threshold,85):
                add(f"{label} utilization above threshold","high",f"{label} utilization is {data.get(key)}%.",["original_data."+key,"original_data."+threshold],"Resource demand is approaching or exceeding operating headroom.","Service degradation or resource exhaustion.","analyze_capacity_and_scaling",{"service":"infrastructure","metric":key},data.get(key),"Capacity plan and safe scaling recommendation","high",None)
        if data.get("disk_free_pct",100) < data.get("disk_min_free_pct",15):
            add("Disk free space below minimum","critical",f"Only {data.get('disk_free_pct')}% disk space is free.",["original_data.disk_free_pct","original_data.disk_min_free_pct"],"Storage consumption is close to capacity.","Writes may fail and services may become unavailable.","identify_safe_storage_reclamation",{"service":"infrastructure","metric":"disk_free_pct"},data.get("disk_free_pct"),"Identify approved cleanup candidates; do not delete automatically","critical",None)
    elif agent_id == "AGENT-07":
        if data.get("unfamiliar_location") or data.get("failed_logins_15m",0) >= 10:
            add("Suspicious sign-in indicators require triage","critical","Unfamiliar location or high failed-login count detected.",["original_data.unfamiliar_location","original_data.failed_logins_15m","original_data.source_ip_reputation"],"Potential account compromise; signals require correlation and analyst validation.","Unauthorized access may occur if the event is genuine.","security_triage_and_containment_recommendation",{"service":"security","scope":"ticket-linked-identity"},data.get("unfamiliar_location"),"Escalate to security analyst; containment options require explicit approval","critical",None)
        if not data.get("mfa_enrolled",True):
            add("MFA control gap on affected identity","high","MFA enrollment is absent in the supplied event context.",["original_data.mfa_enrolled"],"Identity protection control may be incomplete.","Higher risk if credentials are compromised.","review_mfa_control",{"service":"security","scope":"ticket-linked-identity"},False,"Recommend MFA enrollment after identity verification","high",None)
    elif agent_id == "AGENT-08":
        if data.get("recurrence_count_7d",0) > data.get("recurrence_threshold_7d",3):
            add("Recurring incident threshold exceeded","high",f"{data.get('recurrence_count_7d')} related incidents occurred in seven days.",["original_data.recurrence_count_7d","original_data.related_incident_keys"],"A common unresolved underlying problem may be generating repeated incidents.","Repeated service disruption and avoidable support effort.","correlate_incidents_and_changes",{"service":data.get("common_service"),"related_incidents":data.get("related_incident_keys",[])},data.get("recurrence_count_7d"),"Create evidence-backed problem record and investigation tasks","moderate",None)
        if not data.get("change_correlation_found",False):
            findings.append(_finding("F-RCA-CHANGE","No related change identified yet","medium","Available sample data contains no confirmed change correlation.",["original_data.change_correlation_found"],"Change history correlation remains an open investigation.","Root cause remains provisional."))
    elif agent_id == "AGENT-09":
        checks = [("identity_account_created","Identity account"),("mfa_enrolled","MFA enrollment"),("email_license_assigned","Email license"),("device_assigned","Device assignment"),("required_groups_assigned","Required access groups"),("manager_approval_recorded","Manager approval")]
        missing = [label for key,label in checks if not data.get(key,False)]
        if missing:
            add("Onboarding checklist incomplete","high","Incomplete controls: "+", ".join(missing)+".",["original_data."+key for key,label in checks if not data.get(key,False)],"Required onboarding steps have not all been completed or evidenced.","Employee may be unable to work on the planned start date or may receive incorrect access.","complete_approved_onboarding_tasks",{"service":"provisioning","employee_scope":"ticket-linked-employee"},missing,"Complete only individually approved and verified onboarding tasks","high",None)
    if not findings:
        findings.append(_finding("F-000","No threshold breach found","info","The supplied sample data did not trigger the configured deterministic checks.",["original_data"],"No root cause established.","No remediation proposed."))
    return findings, actions

def run_investigation(issue: dict, agent_id: str):
    agent = next((item for item in AGENTS if item["agent_id"] == agent_id), None)
    if not agent:
        raise ValueError("Unknown agent_id")
    if issue.get("agent_id") and issue["agent_id"] != agent_id:
        # Human may override the suggested agent; preserve the override in the run.
        pass
    baseline = deepcopy(issue.get("original_data") or {})
    findings, actions = _evaluate(agent_id, baseline)
    now = datetime.now(timezone.utc).isoformat()
    run_id = "RUN-" + sha256((issue.get("issue_key","unknown")+agent_id+now).encode()).hexdigest()[:12].upper()
    return {
        "contract_version":"1.0.0",
        "run":{"run_id":run_id,"status":"awaiting_approval" if actions else "findings_ready","started_at":now,"completed_at":now,"mode":"sample","correlation_id":issue.get("issue_key")},
        "agent":{"agent_id":agent_id,"name":agent["name"],"version":"0.1.0"},
        "source":{"source_type":"jsm_sample_fixture" if issue.get("source") != "jira" else "jira_service_management","display_name":issue.get("issue_key","Incident"),"scope":{"issue_key":issue.get("issue_key")},"mode":"sample"},
        "baseline":{"captured_at":now,"snapshot_ref":"sample://"+issue.get("issue_key","incident")+"/baseline","integrity_hash":sha256(json.dumps(baseline,sort_keys=True).encode()).hexdigest(),"schema":list(baseline.keys()),"summary":baseline},
        "findings":findings,"proposed_actions":actions,
        "approval":{"required":bool(actions),"status":"pending" if actions else "not_required","approver_id":None,"decided_at":None,"proposal_hash":sha256(json.dumps(actions,sort_keys=True).encode()).hexdigest() if actions else None,"expires_at":None,"rationale":None},
        "execution":{"status":"not_started","actions":[],"started_at":None,"completed_at":None},
        "post_state":None,"differences":[],"verification":{"status":"not_run","checks":[],"verified_at":None,"verifier":None},
        "audit_events":[{"event_id":"EVT-001","event_type":"investigation_completed","occurred_at":now,"actor_id":"sample-agent-engine","details":{"issue_key":issue.get("issue_key"),"agent_id":agent_id,"mode":"sample"}}],
        "limitations":["Deterministic sample-mode checks only; no LLM reasoning or live telemetry connector is configured.","Proposed actions are recommendations and cannot change source systems.","Live execution is disabled; production approval requires authenticated, role-checked human identity."]
    }
