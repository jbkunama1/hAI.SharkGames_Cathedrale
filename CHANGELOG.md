# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Core game engine with deterministic state machine
- Rule implementation based on official Cathedral rules
- Piece definitions with 14 unique buildings per player + neutral Cathedral
- Territory capture and enclosure detection (flood-fill algorithm)
- Three bot difficulty levels (easy, medium, hard)
- React-based UI with Tailwind CSS
- Dark/light theme support
- i18n support (German/English)
- localStorage game save/restore
- Unit tests and bot simulation tests
- Docker support for containerized deployment
- GitHub Actions CI/CD workflows
- PWA manifest and service worker

### Fixed
- TypeScript strict mode compilation errors
- Tailwind CSS PostCSS configuration issues

## [0.1.0] - 2026-12-23

### Added
- Initial project setup with TypeScript, Vite, React, and Tailwind CSS
- Documentation: RULES.md and SPEC.md
- Basic HTML entry point and Vite configuration
- Core engine skeleton with types and board utilities
