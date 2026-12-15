.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara681 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara681 demo

grafico:
	./bin/ara681 grafico > assets/grafico.svg

serve:
	./bin/ara681 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara681 grafico > /tmp/ara681-grafico-check.svg
	diff assets/grafico.svg /tmp/ara681-grafico-check.svg
	./bin/ara681 demo > /dev/null
	./bin/ara681 catalogo exemplo/catalogo-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
