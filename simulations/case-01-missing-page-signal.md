# Simulation Case 1 — Which signal is rogue-only?

Synthetic data. A tumour sample and matched good cells are compared for four candidate signals:

- **Signal A:** tumour 0 copies, good cells 2 copies, RNA absent.
- **Signal B:** tumour 1 copy, good cells 1 copy, RNA half.
- **Signal C:** tumour 0 copies in 40% of sampled cells, good cells 2 copies, RNA low but present.
- **Signal D:** spelling change present in tumour and good cells, RNA present.

## Questions
1. Which signal is the clean rogue-only missing-page signal?
2. Which are traps, and why? Consider inherited differences, mixed cell populations, and partial/subclone signals.
3. Design the audit question: how would you query cells so good cells answer safely and rogue cells cannot?
4. What are the false-positive and false-negative costs? How could rogue cells build a third bridge?
5. What evidence would prove your chosen signal unsafe or useless?

Submit solutions as a GitHub issue using the Simulation solution template. Reasoning quality matters more than titles.
