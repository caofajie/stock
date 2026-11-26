"""Run against a local Vite server: python artifacts/check_api_migration.py [URL].

Uses the supplied API contract as mock responses; never calls the backend.
"""
import re
import sys
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8087'
requests = []
errors = []


def handle(route):
    endpoint = route.request.url.split('?')[0].rsplit('/', 1)[-1]
    params = route.request.post_data_json if route.request.method == 'POST' else {}
    requests.append((endpoint, params))
    if endpoint.startswith('query'):
        assert route.request.method == 'POST'
        is_top = 'TopK' in endpoint
        is_history = endpoint in ('queryBuyStock', 'queryMinuteBuyStock')
        size = params.get('pageSize', 20)
        total = size + 1
        start = (params.get('pageNum', 1) - 1) * size
        records = [{
            'idCard': f'{600000 + i}', 'stockName': f'{endpoint}-{i}',
            'openDate': '20261123', 'closeDate': '20261124',
            'openTime': '93000', 'closeTime': '145500',
            'openPrice': 12.34, 'openPriceHfq': 999,
            'pnlPriceHfq': 888, 'pnlPct': 0 if i == 0 else -2.5,
            'strength': 0,
        } for i in range(start, min(start + size, total))]
        if is_top:
            assert params['top'] == 20
            assert re.fullmatch(r'\d{8}', params['dataTime'])
            data = records
        else:
            assert params['buySell'] in (0, 1)
            if is_history:
                assert isinstance(params['timestamp'], int)
                assert re.fullmatch(r'\d{8}', str(params['timestamp']))
            else:
                assert 'top' not in params
                assert re.fullmatch(r'\d{8}', params['dataTime'])
            data = {'list': records, 'total': total}
    else:
        # Unrelated index/chart requests are outside this migration.
        data = []
    route.fulfill(json={'code': '00000', 'data': data, 'msg': 'ok'})


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 430, 'height': 932})
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/api/v1/**', handle)
    page.goto(BASE)
    page.wait_for_load_state('networkidle')
    page.get_by_role('tab', name='股票', exact=True).click()

    for period, signal_api, history_api in [
        ('抢先手', 'querySuggestMinuteSymbol', 'queryMinuteBuyStock'),
        ('步步高', 'querySuggestSymbol', 'queryBuyStock'),
    ]:
        page.locator('.strategy-tab').filter(has_text=period).click()
        page.get_by_role('tab', name='今日信号', exact=True).click()
        for label, value in [('D信号', 0), ('K信号', 1)]:
            page.locator('.filter-tag:visible').filter(has_text=label).click()
            expect(page.locator('.signal-item:visible')).to_have_count(5)
            expect(page.locator('.signal-item:visible').first).to_contain_text('12.34')
            expect(page.locator('.signal-item:visible').first).to_contain_text('0.00%')
            assert requests[-1] == (signal_api, {
                'pageNum': 1, 'pageSize': 5,
                'dataTime': requests[-1][1]['dataTime'], 'buySell': value,
            }), requests[-1]
            page.locator('.signal-load-more:visible').click()
            expect(page.locator('.signal-item:visible')).to_have_count(6)
            expect(page.locator('.signal-load-done:visible')).to_be_visible()
            assert requests[-1][1]['pageNum'] == 2
        page.get_by_role('tab', name='往期记录', exact=True).click()
        for label, value in [('D信号', 0), ('K信号', 1)]:
            page.locator('.filter-tag:visible').filter(has_text=label).click()
            expect(page.locator('.signal-item:visible')).to_have_count(10)
            assert requests[-1][0] == history_api, requests[-1]
            assert requests[-1][1]['buySell'] == value
            expected_time = ('09:30:00' if label == 'D信号' else '14:55:00') if period == '抢先手' else ('2026/11/23' if label == 'D信号' else '2026/11/24')
            expect(page.locator('.signal-item:visible').first).to_contain_text(expected_time)
            page.locator('.signal-load-more:visible').click()
            expect(page.locator('.signal-item:visible')).to_have_count(11)
            expect(page.locator('.signal-load-done:visible')).to_be_visible()
        old_date = requests[-1][1]['timestamp']
        page.locator('.day-item:not(.day-item--active)').first.click()
        expect(page.locator('.signal-item:visible')).to_have_count(10)
        assert requests[-1][1]['timestamp'] != old_date
        assert requests[-1][1]['pageNum'] == 1

    page.locator('.stock-list-header').click()
    for period, endpoint in [('抢先手', 'queryMinuteTopKSymbol'), ('步步高', 'queryTopKSymbol')]:
        page.locator('.strategy-tab').filter(has_text=period).click()
        expect(page.locator('.bull-item')).to_have_count(20)
        expect(page.locator('.bull-item').first).to_contain_text(endpoint)
        expect(page.locator('.bull-item').first).to_contain_text('12.34')
        expect(page.locator('.bull-item').first).to_contain_text('0.00%')
        assert requests[-1][0] == endpoint
    migrated = {name for name, _ in requests if name.startswith('query')}
    assert len(migrated) == 6, migrated
    assert not errors, errors
    browser.close()
    print(f'PASS: all 6 endpoints; both periods; D/K filters; pagination; date reset; field rendering. {len(requests)} requests checked.')
