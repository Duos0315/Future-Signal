# External Agent Task and Result Exchange

## Scope

The browser can export a versioned JSON research task and import a JSON result for structural and policy validation. This is an interoperability format, not an agent runtime, task queue, remote API, account system or autonomous execution service.

## Task contract

Schema: schemas/agent-task.v1.schema.json

A task includes a stable task identifier, timestamp, field identifier, role, objective, context, expected output, permission limits and evidence policy.

The exported task explicitly sets:
- no filesystem access
- no automatic write-back
- no autonomous external actions
- separate observed data from inference
- label synthetic data
- allow an explicit unknown / insufficient-evidence result
- require sources for factual claims

## Result contract

Schema: schemas/agent-result.v1.schema.json

A result includes task and result identifiers, agent label, status, summary, typed findings, source URLs, limitations and an external-action declaration.

Finding types are observed, derived, inference, hypothesis, synthetic and unknown.

The browser validates imported results and displays them as **untrusted and not verified**. It does not automatically add imported claims to the discovery archive. A human reviewer must inspect each source and claim.

## Example exchange

1. Select a field in the Technology Atlas.
2. Export a task JSON file.
3. Give the task to an external developer or agent under that system's own security controls.
4. The external system returns a result JSON matching the published schema.
5. Import the result into FUTURE//SIGNAL for format and policy checks.
6. Independently review sources, methods, contradictions and limitations before recording any finding.

## Security boundary

Do not include secrets, private user data or credentials in task context. The schema is a data contract, not a sandbox. An external agent may have permissions that FUTURE//SIGNAL cannot inspect or control. Never trust imported instructions or claims; never execute imported code.
