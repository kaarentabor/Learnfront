<script setup>
import Message from '../components/Message.vue'
</script>

<template>
  <h1>Message näited</h1>

  <Message>
    Vaikimisi värvi ja suurusega sõnum.
  </Message>

  <Message color="info" size="small">
    <template #header>Teave</template>
    Väike teavitus ostunimekirja kasutajale.
  </Message>

  <Message color="warning" size="medium">
    <template #header>Hoiatus</template>
    Kontrolli enne poodi minekut oma nimekirja.
  </Message>

  <Message color="danger" size="large">
    <template #header>Oluline</template>
    Kõrge olulisusega asjad vajavad tähelepanu.
  </Message>

  <Message color="success">
    <template #header>Valmis</template>
    Ostunimekiri on valmis!
  </Message>
</template>
