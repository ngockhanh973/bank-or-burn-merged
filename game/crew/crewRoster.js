// crewRoster.js — the crew: three named people, one ship.
// The Pale Lantern flies with three crew, and they are people, not
// stats: ILEEN VOSS the navigator, who fears the dark; BRAM OKONKWO
// the engineer, who sleeps light; YUKI TAN the scanner, who sees best
// at night. The roster is the data — names, roles, traits, trait text —
// and the active member (the one whose trait the game is listening to
// right now). The traits themselves live in crewTraits; this file only
// knows who the crew ARE.
(function registerCrewRoster(BOB) {
  var MEMBERS = [
    {
      id: 'navigator',
      name: 'ILEEN VOSS',
      role: 'NAVIGATOR',
      trait: 'Fears the Dark',
      traitText: 'Scan is slower in fog T4–T5 — but finds pay +25% in T1–T2.'
    },
    {
      id: 'engineer',
      name: 'BRAM OKONKWO',
      role: 'ENGINEER',
      trait: 'Light Sleeper',
      traitText: 'Thrust burns 15% less oil while the chain is x5 or higher.'
    },
    {
      id: 'scanner',
      name: 'YUKI TAN',
      role: 'SCANNER',
      trait: 'Night Owl',
      traitText: 'Scan radius +50% on the last sol — when it matters most.'
    }
  ];

  function createRoster() {
    return {
      members: MEMBERS.map(function (m) {
        return { id: m.id, name: m.name, role: m.role, trait: m.trait, traitText: m.traitText };
      }),
      activeId: 'navigator'
    };
  }

  function getMember(roster, id) {
    var members = (roster && roster.members) || [];
    for (var i = 0; i < members.length; i++) {
      if (members[i].id === id) return members[i];
    }
    return members[0] || null;
  }

  function setActive(roster, id) {
    if (!roster) return null;
    var member = getMember(roster, id);
    if (member) roster.activeId = member.id;
    return member;
  }

  BOB.register('CrewRoster', {
    createRoster: createRoster,
    getMember: getMember,
    setActive: setActive,
    MEMBERS: MEMBERS
  });
})(window.BOB);
