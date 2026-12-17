from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_all():
    print("--- 1. Testing Health Check ---")
    res = client.get('/api/v1/health')
    assert res.status_code == 200
    print("PASS: Health Check OK ->", res.json())

    print("\n--- 2. Testing Role Metrics ---")
    for role in ['plant_manager', 'shift_supervisor', 'maintenance_tech']:
        res = client.get(f'/api/v1/metrics?role={role}')
        assert res.status_code == 200
        data = res.json()
        assert len(data['kpis']) == 4
        print(f"PASS: {role} has 4 KPIs: {[k['label'] for k in data['kpis']]}")

    print("\n--- 3. Testing Alerts Ingestion ---")
    res = client.get('/api/v1/alerts')
    assert res.status_code == 200
    alerts = res.json()
    assert len(alerts) >= 3
    print(f"PASS: Retrieved {len(alerts)} alerts")

    print("\n--- 4. Testing Edge Case 1: Safety Interlock ---")
    safety_alert = next((a for a in alerts if a['code'] == 'SAF-HV-901'), None)
    assert safety_alert is not None
    assert 'Safety Interlock Mandatory Stop' in safety_alert['conflict_flags']
    print(f"PASS: Safety alert flag verified: {safety_alert['conflict_flags']}")

    print("\n--- 5. Testing Edge Case 2: Maintenance vs Continuity Conflict ---")
    disp_alert = next((a for a in alerts if a['code'] == 'ERR-DISP-402'), None)
    assert disp_alert is not None
    assert 'Production vs. Maintenance Conflict' in disp_alert['conflict_flags']
    print(f"PASS: Dispenser conflict verified: {disp_alert['conflict_flags']}")

    print("\n--- 6. Testing Escalation Workflow ---")
    res = client.post('/api/v1/alerts/ALT-2026-0402/escalate', json={
        'notes': 'Line 2 starvation imminent. Escalating to Operations Director.',
        'target_tier': 'plant_manager',
        'user_role': 'Shift Supervisor'
    })
    assert res.status_code == 200
    esc = res.json()['alert']
    assert esc['escalation_stage'] == 3
    print(f"PASS: Alert escalated to Tier {esc['escalation_stage']}")

    print("\n--- 7. Testing Override Logging ---")
    res = client.post('/api/v1/alerts/ALT-2026-0389/override', json={
        'reason': 'Optics temperature within tolerable shift limits',
        'operator_id': 'SUP-CHEN',
        'suppress_shift': True
    })
    assert res.status_code == 200
    ovr = res.json()['alert']
    assert ovr['status'] == 'overridden'
    print(f"PASS: Alert overridden with status: {ovr['status']}")

    print("\n--- 8. Testing Resolution Workflow ---")
    res = client.post('/api/v1/alerts/ALT-2026-0402/resolve', json={
        'resolution_notes': '10-minute nozzle solvent purge complete. Flow rate restored to 14.0 mL/s.',
        'technician_id': 'TECH-402'
    })
    assert res.status_code == 200
    res_alert = res.json()['alert']
    assert res_alert['status'] == 'resolved'
    print(f"PASS: Alert resolved with status: {res_alert['status']}")

    print("\n--- 9. Testing Copilot Multi-Agent RAG ---")
    res = client.post('/api/v1/copilot/chat', json={
        'prompt': 'Explain Station 4 Bottleneck and trade-off options',
        'role': 'plant_manager',
        'alert_id': 'ALT-2026-0402'
    })
    assert res.status_code == 200
    chat = res.json()
    assert len(chat['reply']) > 20
    assert len(chat['citations']) > 0
    print("PASS: Copilot reply generated with citations:", chat['citations'])

    print("\n==========================================")
    print(" ALL 9 SUITE INTEGRATION TESTS PASSED 100%")
    print("==========================================")

if __name__ == '__main__':
    test_all()
