SHELL := /bin/zsh

NPM := npm
DIST_ROOT ?= dist
DEV_DIST_ROOT ?= dist/dev
DOCS_DIR ?= docs

GIT_VERSION_NAME := $(shell git describe --tags --always --dirty 2>/dev/null || echo 0.1.0-dev)
GIT_VERSION := $(shell printf '%s\n' "$(GIT_VERSION_NAME)" | sed -E 's/^[^0-9]*//' | grep -Eo '[0-9]+' | head -n 4 | paste -sd '.' -)
ifeq ($(strip $(GIT_VERSION)),)
GIT_VERSION := 0.1.0
endif

BUILD_ENV = EXTENSION_VERSION="$(GIT_VERSION)" EXTENSION_VERSION_NAME="$(GIT_VERSION_NAME)"

.PHONY: help chrome firefox chrome-dev firefox-dev docs-build clean

help:
	@echo "Available targets:"
	@echo "  make chrome       Build Chrome extension into $(DIST_ROOT)/chrome using version $(GIT_VERSION_NAME)"
	@echo "  make firefox      Build Firefox extension into $(DIST_ROOT)/firefox using version $(GIT_VERSION_NAME)"
	@echo "  make chrome-dev   Watch Chrome dev extension into $(DEV_DIST_ROOT)/chrome"
	@echo "  make firefox-dev  Watch Firefox dev extension into $(DEV_DIST_ROOT)/firefox"
	@echo "  make docs-build   Build Astro/Starlight docs from $(DOCS_DIR)"
	@echo "  make clean        Remove build artifacts"

chrome:
	@echo "Building Chrome extension $(GIT_VERSION_NAME)"
	@$(BUILD_ENV) $(NPM) run build:chrome

firefox:
	@echo "Building Firefox extension $(GIT_VERSION_NAME)"
	@$(BUILD_ENV) $(NPM) run build:firefox

chrome-dev:
	@echo "Watching Chrome dev extension $(GIT_VERSION_NAME) into $(DEV_DIST_ROOT)/chrome"
	@echo "Install via: chrome://extensions"
	@echo "Load unpacked path: $(PWD)/$(DEV_DIST_ROOT)/chrome"
	@EXTENSION_DIST_ROOT="$(DEV_DIST_ROOT)" $(BUILD_ENV) $(NPM) run dev:chrome

firefox-dev:
	@echo "Watching Firefox dev extension $(GIT_VERSION_NAME) into $(DEV_DIST_ROOT)/firefox"
	@echo "Install via: about:debugging#/runtime/this-firefox"
	@echo "Temporary add-on manifest: $(PWD)/$(DEV_DIST_ROOT)/firefox/manifest.json"
	@EXTENSION_DIST_ROOT="$(DEV_DIST_ROOT)" $(BUILD_ENV) $(NPM) run dev:firefox

docs-build:
	@if [ ! -f "$(DOCS_DIR)/package.json" ]; then \
		echo "No Astro docs project found at $(DOCS_DIR). Add it in the next step."; \
		exit 1; \
	fi
	@echo "Building Astro documentation from $(DOCS_DIR)"
	@$(NPM) --prefix "$(DOCS_DIR)" run build

clean:
	@rm -rf dist
