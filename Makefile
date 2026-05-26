.PHONY: injection
injection:
	node --import tsx/esm src/injection/index.ts

.PHONY: services
services:
	node --import tsx/esm src/services/index.ts
