from pathlib import Path
p=Path('bus/lib/route-fresh-surface-buses.ts');s=p.read_text()
a='state = yield* insertFreshPair(native, state, pair)';b='state = yield* insertFreshPair(native, state, pair, allocation)';assert s.count(a)==1;s=s.replace(a,b)
a='''  pair: NonNullable<SimpleRouteJson["differentialPairs"]>[number],
): Generator<void, FlexibleSignalState | null> {''';b='''  pair: NonNullable<SimpleRouteJson["differentialPairs"]>[number],
  allocation: SimpleRouteJson,
): Generator<void, FlexibleSignalState | null> {''';assert s.count(a)==1;s=s.replace(a,b)
a='''  const triedSoft = new Set<string>()
  for (const { layer, releaseOrdinary, firstCandidateOnly } of phases) {'''
b='''  const assignedLayer = allocation.connections.find(
    (connection) => connection.name === members[0].name,
  )!.pointsToConnect[0].layer
  phases.sort((first, second) =>
    Number(first.layer !== assignedLayer) - Number(second.layer !== assignedLayer),
  )
  const triedSoft = new Set<string>()
  for (const { layer, releaseOrdinary, firstCandidateOnly } of phases) {''';assert s.count(a)==1;s=s.replace(a,b)
p.write_text(s)
