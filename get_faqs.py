import urllib.request
import re

url = 'https://thehoneypalaceafrica.com/faqs/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read().decode('utf-8')

# Elementor tabs
titles = re.findall(r'<a[^>]*class=[\"\'\s]*elementor-accordion-title[^>]*>(.*?)</a>', html, re.IGNORECASE | re.DOTALL)
contents = re.findall(r'<div[^>]*class=[\"\'\s]*elementor-tab-content[^>]*>(.*?)</div>', html, re.IGNORECASE | re.DOTALL)

def clean(text):
    return re.sub(r'<[^>]+>', '', text).strip()

if not titles:
    # Try another elementor format
    titles = re.findall(r'<span[^>]*class=[\"\'\s]*elementor-toggle-title[^>]*>(.*?)</span>', html, re.IGNORECASE | re.DOTALL)
    contents = re.findall(r'<div[^>]*class=[\"\'\s]*elementor-toggle-text[^>]*>(.*?)</div>', html, re.IGNORECASE | re.DOTALL)

for t, c in zip(titles, contents):
    print('Q:', clean(t))
    print('A:', clean(c))
