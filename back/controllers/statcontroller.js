import Courrier from "../models/courrierArrive.js";
import CourrierD from "../models/courrierDepart.js";

export const getStats = async (req, res) => {
  try {
    const now = new Date();
   
    const currentYear = now.getFullYear();

   
    const totalArrive = await Courrier.countDocuments();
    const arriveNonTransmis = await Courrier.countDocuments({ etatDuCourrier: "Non transmis" });
    const arriveTransmis = await Courrier.countDocuments({ etatDuCourrier: "transmis" });
    

    const totalDepart = await CourrierD.countDocuments();
    const departNonEnvoye = await CourrierD.countDocuments({ etatCourrier: "Non Envoyé" });
    const departEnvoye = await CourrierD.countDocuments({ etatCourrier: "Envoyé" });
   

    const directeurEnAttente = await Courrier.countDocuments({observations: "En attente"});

    const directeurConfirme = await Courrier.countDocuments({observations: "confirmé"});

    
    const arriveParMois = await Courrier.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: { $month: "$date" },
          count: { $sum: 1 }
        }
      }
    ]);

    const departParMois = await CourrierD.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: { $month: "$date" },
          count: { $sum: 1 }
        }
      }
    ]);

    // tableau lisible pour le frontend
    const months = ["Jan", "Fev", "Mar", "Avr", "Mai", "Jun", "Jul", "Aou", "Sep", "Oct", "Nov", "Dec"];

    const statsMensuelles = months.map((m, index) => ({
      month: m,
      arrive: arriveParMois.find(a => a._id === index + 1)?.count || 0,
      depart: departParMois.find(d => d._id === index + 1)?.count || 0
    }));


   
    res.json({
      arrive: {
        total: totalArrive,
        transmis: arriveTransmis,
        nonTransmis: arriveNonTransmis,
       
      },
      depart: {
        total: totalDepart,
        envoye: departEnvoye,
        nonEnvoye: departNonEnvoye,
        
      },
      directeur: {
        enAttente: directeurEnAttente,
        confirme: directeurConfirme
      },
      mois: statsMensuelles  
    });

  } catch (error) {
    console.error("Erreur stats:", error);
    res.status(500).json({ error: "Erreur serveur pour les stats" });
  }
};
